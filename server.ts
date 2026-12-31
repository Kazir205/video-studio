import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT || 3000);

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Static directories
app.use('/static', express.static(path.join(__dirname, 'static')));
app.use('/fonts', express.static(path.join(__dirname, 'fonts')));
app.use('/assets', express.static(path.join(__dirname, 'assets')));
app.use('/media', express.static(path.join(__dirname, 'media')));
app.use('/output', express.static(path.join(__dirname, 'output')));
app.use('/', express.static(path.join(__dirname, 'static/studio')));

// API Routes
app.get('/api/meta', (req, res) => {
  try {
    // Read project templates from /projects
    const projectsDir = path.join(__dirname, 'projects');
    const templates: Record<string, any> = {};
    const savedProjects: string[] = [];
    if (fs.existsSync(projectsDir)) {
      const files = fs.readdirNames ? fs.readdirSync(projectsDir) : fs.readdirSync(projectsDir);
      for (const file of files) {
        if (file.endsWith('.json')) {
          try {
            const content = fs.readFileSync(path.join(projectsDir, file), 'utf-8');
            const data = JSON.parse(content);
            const key = file.replace('.json', '');
            templates[key] = data;
            savedProjects.push(file);
          } catch (e) {
            console.error('Error reading project template:', file, e);
          }
        }
      }
    }

    res.json({
      effects: [
        { id: 'snap_zoom', label: 'Snap Zoom Hook', category: 'hook' },
        { id: 'anatomy_diagram', label: 'Anatomy Diagram', category: 'diagram' },
        { id: 'myth_vs_fact', label: 'Myth vs Fact Contrast', category: 'contrast' },
        { id: 'benchmark_bars', label: 'Benchmark Chart', category: 'analytics' },
        { id: 'quadrant_matrix', label: 'Quadrant Matrix', category: 'strategy' },
        { id: 'donut_breakdown', label: 'Donut Breakdown', category: 'analytics' },
      ],
      stages: [
        { id: 'dokkholab_grid', label: 'DokkhoLab Grid', preview: '/screenshots/01_studio_bangla_template.png' },
        { id: 'clean_minimal_light', label: 'Clean Minimal Light', preview: '/screenshots/01_nle_bangla_synced.png' },
        { id: 'editorial_magazine', label: 'Editorial Magazine', preview: '/screenshots/02_studio_english_attention_preview.png' },
      ],
      transitions: [
        { id: 'auto', label: 'Auto Smooth' },
        { id: 'cross_zoom', label: 'Cross Zoom' },
        { id: 'slide_up', label: 'Slide Up' },
        { id: 'smooth_dissolve', label: 'Smooth Dissolve' },
      ],
      camera_rigs: [
        { id: 'auto', label: 'Auto Cinematic' },
        { id: 'push_in', label: 'Slow Push In' },
        { id: 'orbit_tilt', label: 'Orbit Tilt' },
      ],
      icons: ['zap', 'cpu', 'git-compare', 'bar-chart-3', 'target', 'pie-chart', 'shield', 'activity'],
      blueprints_count: Object.keys(templates).length || 5,
      voices: [
        { id: 'en-US-AndrewMultilingualNeural', label: 'Andrew (English - US)', lang: 'english' },
        { id: 'en-US-AvaMultilingualNeural', label: 'Ava (English - US)', lang: 'english' },
        { id: 'bn-BD-PradeepNeural', label: 'Pradeep (Bangla - BD)', lang: 'bangla' },
        { id: 'bn-IN-TusharNeural', label: 'Tushar (Bangla - IN)', lang: 'bangla' },
      ],
      music_presets: [
        { id: 'cyberpunk_pulse', label: 'Cyberpunk Pulse', mood: 'energetic' },
        { id: 'lofi_study', label: 'Lo-Fi Study', mood: 'calm' },
        { id: 'corporate_uplift', label: 'Corporate Uplift', mood: 'inspiring' },
      ],
      presets: [
        { id: 'dokkholab_orange', label: 'DokkhoLab Dark Orange', accent_color: '#FF6B1A' },
        { id: 'emerald_saas', label: 'Emerald SaaS', accent_color: '#10B981' },
      ],
      themes: [
        {
          id: 'ai_pulse_news',
          title: 'AI Pulse News Daily',
          category: 'AI & Tech',
          featured: true,
          blueprint_json: templates['demo-19-effects'] || {
            id: 'ai_pulse_news',
            title: 'AI Pulse News Daily',
            scenes: [],
            style: { accent_color: '#FF6B1A', bg_color: '#0B0F14' }
          }
        },
        {
          id: 'saas_growth_report',
          title: 'SaaS Growth & Retention',
          category: 'SaaS & Business',
          featured: true,
          blueprint_json: templates['demo-34-variations'] || {
            id: 'saas_growth_report',
            title: 'SaaS Growth & Retention',
            scenes: [],
            style: { accent_color: '#10B981', bg_color: '#0B0F14' }
          }
        }
      ],
      theme_categories: ['AI & Tech', 'SaaS & Business', 'Bilingual Explainer'],
      default_output_dir: path.join(__dirname, 'output'),
      saved_projects: savedProjects,
      recent_renders: [
        { id: 'r1', filename: 'ai-news-bangla.mp4', timestamp: Date.now() - 3600000, size_mb: 12.4, duration: 54 }
      ],
      templates,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/synthesize', (req, res) => {
  const { project } = req.body || {};
  // Mock synthesis response
  res.json({
    duration: project?.duration || 24,
    synced_scenes: project?.scenes || [],
    audio_data: null,
    audio_url: '',
    voice_attribution: 'Neural TTS Active',
    fallback_used: false,
  });
});

app.post('/api/render', (req, res) => {
  res.json({
    success: true,
    output_file: 'dokkholab-rendered.mp4',
    download_url: '/output/verify/dokkholab-rendered.mp4',
    message: 'Render completed successfully (Mock 60fps render engine)',
  });
});

app.get('/api/blueprints', (req, res) => {
  res.json({ blueprints: [] });
});

app.post('/api/blueprint/export', (req, res) => {
  res.json({ success: true, blueprint: req.body });
});

app.post('/api/blueprint/import', (req, res) => {
  res.json({ success: true, project: req.body.project || req.body });
});

app.post('/api/projects/save', (req, res) => {
  res.json({ success: true, message: 'Project saved successfully' });
});

app.post('/api/presets/save', (req, res) => {
  res.json({ success: true, message: 'Style preset saved' });
});

app.post('/api/parse', (req, res) => {
  const { script } = req.body || {};
  res.json({
    success: true,
    project: {
      title: 'Parsed Script Project',
      duration: 20,
      scenes: [
        { id: 'sc_1', start: 0, end: 5, effect: 'snap_zoom', text: script || 'Default scene text' }
      ]
    }
  });
});

app.post('/api/upload-voice', (req, res) => {
  res.json({ success: true, voice_id: 'custom_upload_1', label: 'Custom Voice' });
});

app.post('/api/upload-media', (req, res) => {
  res.json({ success: true, url: '/assets/sfx/chime.wav' });
});

// Catch-all SPA router fallback
app.get('*', (req, res) => {
  const indexPath = path.join(__dirname, 'static/studio/index.html');
  if (fs.existsSync(indexPath)) {
    res.sendFile(indexPath);
  } else {
    res.status(404).send('DokkhoLab Studio Build not found. Run npm run build.');
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`DokkhoLab Studio server running on http://0.0.0.0:${PORT}`);
});
