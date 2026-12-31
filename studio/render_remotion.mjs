import { bundle } from '@remotion/bundler';
import { renderMedia, selectComposition } from '@remotion/renderer';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BASE_STUDIO_DIR = path.resolve(__dirname, '..');

function getMaxMtimeMs(dir) {
  let maxMs = 0;
  if (!fs.existsSync(dir)) return maxMs;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      maxMs = Math.max(maxMs, getMaxMtimeMs(full));
    } else if (entry.isFile()) {
      const m = fs.statSync(full).mtimeMs;
      if (m > maxMs) maxMs = m;
    }
  }
  return maxMs;
}

function mimeFor(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.mp4') return 'video/mp4';
  if (ext === '.webm') return 'video/webm';
  if (ext === '.m4a' || ext === '.aac') return 'audio/mp4';
  if (ext === '.mp3') return 'audio/mpeg';
  if (ext === '.wav') return 'audio/wav';
  if (ext === '.png') return 'image/png';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.ttf') return 'font/ttf';
  return 'application/octet-stream';
}

/** Local range-supporting HTTP asset server so Remotion renders local files seamlessly. */
function startAssetServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
      let target = null;
      if (reqPath.startsWith('/fonts/')) {
        target = path.join(BASE_STUDIO_DIR, 'fonts', path.basename(reqPath));
      } else if (reqPath.startsWith('/media/uploads/')) {
        target = path.join(BASE_STUDIO_DIR, 'uploads', path.basename(reqPath));
      } else if (reqPath.startsWith('/media/samples/')) {
        target = path.join(BASE_STUDIO_DIR, 'samples', path.basename(reqPath));
      } else if (reqPath.startsWith('/media/audio/')) {
        target = path.join(BASE_STUDIO_DIR, '.audio_cache', path.basename(reqPath));
      } else if (reqPath.startsWith('/file')) {
        const u = new URL(req.url, 'http://127.0.0.1');
        const fp = u.searchParams.get('path');
        if (fp) target = path.resolve(fp);
      }

      if (!target || !fs.existsSync(target) || !fs.statSync(target).isFile()) {
        res.statusCode = 404;
        res.end('Not found');
        return;
      }

      const stat = fs.statSync(target);
      const total = stat.size;
      const ctype = mimeFor(target);
      const range = req.headers.range;
      if (range) {
        const m = /^bytes=(\d+)-(\d*)$/.exec(range);
        if (m) {
          const start = Number(m[1]);
          const end = m[2] ? Math.min(total - 1, Number(m[2])) : total - 1;
          res.writeHead(206, {
            'Content-Range': `bytes ${start}-${end}/${total}`,
            'Accept-Ranges': 'bytes',
            'Content-Length': String(end - start + 1),
            'Content-Type': ctype,
            'Access-Control-Allow-Origin': '*',
          });
          fs.createReadStream(target, { start, end }).pipe(res);
          return;
        }
      }

      res.writeHead(200, {
        'Content-Length': String(total),
        'Content-Type': ctype,
        'Accept-Ranges': 'bytes',
        'Access-Control-Allow-Origin': '*',
      });
      fs.createReadStream(target).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function rewriteMediaUrls(obj, baseUrl) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map((v) => rewriteMediaUrls(v, baseUrl));
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (typeof v === 'string') {
      if (v.startsWith('/fonts/') || v.startsWith('/media/')) {
        out[k] = `${baseUrl}${v}`;
      } else {
        out[k] = v;
      }
    } else {
      out[k] = rewriteMediaUrls(v, baseUrl);
    }
  }
  return out;
}

async function main() {
  const args = process.argv.slice(2);
  const idxJob = args.indexOf('--job');
  if (idxJob < 0 || !args[idxJob + 1]) {
    throw new Error('Missing --job <job.json>');
  }
  const job = JSON.parse(fs.readFileSync(args[idxJob + 1], 'utf-8'));

  if (job.binariesDirectory) {
    const sep = process.platform === 'win32' ? ';' : ':';
    process.env.PATH = `${job.binariesDirectory}${sep}${process.env.PATH || ''}`;
  }

  const { server, port } = await startAssetServer();
  const baseUrl = `http://127.0.0.1:${port}`;

  try {
    const rawProps = rewriteMediaUrls(job.inputProps, baseUrl);
    if (job.talkingVideoAbsPath && fs.existsSync(job.talkingVideoAbsPath)) {
      if (!rawProps.project.talkingHead) rawProps.project.talkingHead = {};
      rawProps.project.talkingHead.processedVideoUrl = `${baseUrl}/file?path=${encodeURIComponent(job.talkingVideoAbsPath)}`;
    }
    rawProps.assetBaseUrl = baseUrl;

    const srcDir = path.join(__dirname, 'src');
    const entryPoint = path.join(srcDir, 'remotion', 'index.ts');
    const cachedBundle = path.join(__dirname, '.remotion_bundle');
    const stampFile = path.join(cachedBundle, '.bundle_stamp');
    const srcMtime = Math.max(getMaxMtimeMs(srcDir), fs.existsSync(entryPoint) ? fs.statSync(entryPoint).mtimeMs : 0);

    let serveUrl = cachedBundle;
    let needsBundle = true;
    if (fs.existsSync(path.join(cachedBundle, 'index.html')) && fs.existsSync(stampFile)) {
      const builtAt = Number(fs.readFileSync(stampFile, 'utf-8').trim() || '0');
      if (builtAt >= srcMtime) {
        needsBundle = false;
      }
    }

    if (needsBundle) {
      console.log('PROGRESS:22:Building Remotion cache bundle (one-time)...');
      serveUrl = await bundle({
        entryPoint,
        outDir: cachedBundle,
        onProgress: (p) => {
          if (p % 25 === 0) console.log(`PROGRESS:${22 + Math.round(p * 0.08)}:Bundling ${p}%`);
        },
      });
      fs.writeFileSync(stampFile, String(Date.now()), 'utf-8');
    } else {
      console.log('PROGRESS:30:Using cached Remotion bundle (instant)...');
    }

    // Skip second Chrome launch when explicit metadata is supplied from Python
    let composition;
    if (rawProps.width && rawProps.height && rawProps.fps && rawProps.durationInFrames) {
      composition = {
        id: 'DokkhoLabVideo',
        width: Number(rawProps.width),
        height: Number(rawProps.height),
        fps: Number(rawProps.fps),
        durationInFrames: Number(rawProps.durationInFrames),
        defaultProps: {},
        props: rawProps,
        defaultCodec: 'h264',
        defaultOutName: 'DokkhoLabVideo.mp4',
        defaultVideoImageFormat: 'jpeg',
        defaultPixelFormat: 'yuv420p',
      };
    } else {
      composition = await selectComposition({
        serveUrl,
        id: 'DokkhoLabVideo',
        inputProps: rawProps,
        browserExecutable: job.browserExecutable || undefined,
      });
    }

    const rawScale = Number(job.scale || 1.0);
    const scale = Math.abs(rawScale - 2 / 3) < 0.002 ? 2 / 3 : rawScale;
    const outW = Math.round(composition.width * scale);
    const outH = Math.round(composition.height * scale);
    const workers = Math.min(6, Math.max(4, Math.floor((os.cpus().length || 6) * 0.75)));

    console.log(`PROGRESS:34:Rendering ${composition.durationInFrames} frames at ${composition.fps}fps (${outW}x${outH}, concurrency ${job.concurrency || '50%'}) ...`);
    let lastLogged = -1;
    await renderMedia({
      composition,
      serveUrl,
      codec: 'h264',
      videoBitrate: job.videoBitrate || '8M',
      imageFormat: job.imageFormat || 'jpeg',
      jpegQuality: Number(job.jpegQuality || 80),
      pixelFormat: 'yuv420p',
      x264Preset: job.x264Preset || 'veryfast',
      scale,
      isProduction: true,
      outputLocation: job.videoOutPath,
      inputProps: rawProps,
      overwrite: true,
      muted: true,
      browserExecutable: job.browserExecutable || undefined,
      chromiumOptions: {
        gl: job.gl || 'angle',
      },
      hardwareAcceleration: job.hardwareAcceleration || 'if-possible',
      concurrency: job.concurrency || '50%',
      timeoutInMilliseconds: 60000,
      onProgress: ({ progress, renderedFrames, encodedFrames }) => {
        const pct = Math.min(93, Math.round(34 + progress * 59));
        if (pct >= lastLogged + 4 || progress >= 0.99) {
          lastLogged = pct;
          console.log(`PROGRESS:${pct}:Rendering frame ${renderedFrames}/${composition.durationInFrames} (${encodedFrames} encoded)`);
        }
      },
    });

    console.log('PROGRESS:94:Visual stream complete!');
  } finally {
    server.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
