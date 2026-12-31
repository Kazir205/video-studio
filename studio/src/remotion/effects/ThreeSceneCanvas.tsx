import React, { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';
import { noise2D } from '@remotion/noise';

export type ThreeSceneVariant = 'neural_network' | 'gpu_rack' | 'spatial_grid' | 'quantum_orb';

interface ThreeSceneCanvasProps {
  variant: ThreeSceneVariant;
  timeSec: number;
  width: number;
  height: number;
  accentColor: string;
  secondaryColor: string;
  style?: React.CSSProperties;
}

interface SceneHandles {
  renderer: THREE.WebGLRenderer | null;
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  root: THREE.Group;
  dynamicGeo?: THREE.BufferGeometry;
  basePos?: Float32Array;
  packets?: THREE.Mesh[];
  layers?: THREE.Group[];
  rings?: THREE.Mesh[];
  core?: THREE.Mesh;
  wire?: THREE.LineSegments;
  fallback2d: boolean;
}

function drawFallback2D(
  canvas: HTMLCanvasElement,
  variant: ThreeSceneVariant,
  timeSec: number,
  width: number,
  height: number,
  accentColor: string,
  secondaryColor: string,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, width, height);
  const cx = width * 0.5;
  const cy = height * 0.5;
  const rBase = Math.min(width, height) * 0.34;

  // Deterministic 3D-to-2D Fibonacci node sphere fallback if WebGL context is constrained
  const n = variant === 'gpu_rack' ? 16 : 22;
  const pts: Array<{ x: number; y: number; z: number }> = [];
  for (let i = 0; i < n; i++) {
    const phi = Math.acos(1 - (2 * (i + 0.5)) / n);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i + timeSec * 0.65;
    const x0 = Math.sin(phi) * Math.cos(theta);
    const y0 = variant === 'gpu_rack' ? ((i % 4) - 1.5) * 0.42 : Math.cos(phi);
    const z0 = Math.sin(phi) * Math.sin(theta);
    const rotY = x0 * Math.cos(timeSec * 0.3) - z0 * Math.sin(timeSec * 0.3);
    const rotZ = x0 * Math.sin(timeSec * 0.3) + z0 * Math.cos(timeSec * 0.3);
    const scale = 2.4 / (2.4 - rotZ);
    pts.push({ x: cx + rotY * rBase * scale, y: cy + y0 * rBase * scale, z: rotZ });
  }
  ctx.lineWidth = 1.4;
  for (let i = 0; i < pts.length; i++) {
    for (let j = i + 1; j < pts.length; j++) {
      const dx = pts[i].x - pts[j].x;
      const dy = pts[i].y - pts[j].y;
      if (dx * dx + dy * dy < (rBase * 0.95) ** 2) {
        ctx.strokeStyle = i % 2 === 0 ? `${accentColor}66` : `${secondaryColor}55`;
        ctx.beginPath();
        ctx.moveTo(pts[i].x, pts[i].y);
        ctx.lineTo(pts[j].x, pts[j].y);
        ctx.stroke();
      }
    }
  }
  for (const p of pts) {
    ctx.fillStyle = p.z > 0 ? accentColor : secondaryColor;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 4.5 + p.z * 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
}

function populateScene(
  handles: SceneHandles,
  variant: ThreeSceneVariant,
  accentHex: string,
  secHex: string,
) {
  const { root } = handles;
  while (root.children.length > 0) root.remove(root.children[0]);

  const cA = new THREE.Color(accentHex || '#06B6D4');
  const cB = new THREE.Color(secHex || '#8B5CF6');

  if (variant === 'neural_network' || variant === 'quantum_orb') {
    const coreGeo = new THREE.IcosahedronGeometry(variant === 'quantum_orb' ? 0.95 : 0.85, variant === 'quantum_orb' ? 2 : 1);
    const coreMat = new THREE.MeshBasicMaterial({ color: cA, wireframe: true, transparent: true, opacity: 0.72 });
    const core = new THREE.Mesh(coreGeo, coreMat);
    root.add(core);
    handles.core = core;

    const innerGeo = new THREE.SphereGeometry(0.46, 20, 20);
    const innerMat = new THREE.MeshBasicMaterial({ color: cB, transparent: true, opacity: 0.45 });
    root.add(new THREE.Mesh(innerGeo, innerMat));

    // 26 Fibonacci 3D nodes + synaptic web
    const nodes: THREE.Vector3[] = [];
    const N = 26;
    const nodeGeo = new THREE.SphereGeometry(0.085, 10, 10);
    const nodeMatA = new THREE.MeshBasicMaterial({ color: cA });
    const nodeMatB = new THREE.MeshBasicMaterial({ color: cB });
    for (let i = 0; i < N; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / N);
      const theta = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 1.65 + (i % 3) * 0.28;
      const v = new THREE.Vector3(
        r * Math.sin(phi) * Math.cos(theta),
        r * Math.cos(phi),
        r * Math.sin(phi) * Math.sin(theta),
      );
      nodes.push(v);
      const m = new THREE.Mesh(nodeGeo, i % 2 === 0 ? nodeMatA : nodeMatB);
      m.position.copy(v);
      root.add(m);
    }

    const linePositions: number[] = [];
    for (let i = 0; i < N; i++) {
      for (let j = i + 1; j < N; j++) {
        if (nodes[i].distanceTo(nodes[j]) < 1.55) {
          linePositions.push(nodes[i].x, nodes[i].y, nodes[i].z, nodes[j].x, nodes[j].y, nodes[j].z);
        }
      }
    }
    const lineGeo = new THREE.BufferGeometry();
    lineGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePositions, 3));
    const lineMat = new THREE.LineBasicMaterial({ color: cB, transparent: true, opacity: 0.44 });
    root.add(new THREE.LineSegments(lineGeo, lineMat));

    const rings: THREE.Mesh[] = [];
    [2.15, 2.55].forEach((rad, idx) => {
      const ringGeo = new THREE.TorusGeometry(rad, 0.024, 12, 72);
      const ringMat = new THREE.MeshBasicMaterial({ color: idx === 0 ? cA : cB, transparent: true, opacity: 0.65 });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.rotation.x = idx === 0 ? 0.85 : -0.65;
      ring.rotation.y = idx === 0 ? 0.4 : -0.7;
      root.add(ring);
      rings.push(ring);
    });
    handles.rings = rings;
  } else if (variant === 'gpu_rack') {
    const layers: THREE.Group[] = [];
    const boxGeo = new THREE.BoxGeometry(2.5, 0.24, 1.8);
    const edgeGeo = new THREE.EdgesGeometry(boxGeo);
    for (let i = 0; i < 4; i++) {
      const g = new THREE.Group();
      const fillMat = new THREE.MeshBasicMaterial({
        color: i === 3 ? cA : new THREE.Color('#0E172A'),
        transparent: true,
        opacity: i === 3 ? 0.26 : 0.78,
      });
      const wireMat = new THREE.LineBasicMaterial({ color: i % 2 === 0 ? cA : cB });
      g.add(new THREE.Mesh(boxGeo, fillMat));
      g.add(new THREE.LineSegments(edgeGeo, wireMat));
      // Glowing micro-chips inside wafer
      const chipGeo = new THREE.BoxGeometry(0.45, 0.27, 0.45);
      const chip = new THREE.Mesh(chipGeo, new THREE.MeshBasicMaterial({ color: i % 2 === 0 ? cA : cB, wireframe: true }));
      g.add(chip);
      g.position.y = (i - 1.5) * 0.62;
      root.add(g);
      layers.push(g);
    }
    handles.layers = layers;

    const packets: THREE.Mesh[] = [];
    const pGeo = new THREE.OctahedronGeometry(0.11, 0);
    for (let k = 0; k < 8; k++) {
      const p = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: k % 2 === 0 ? cA : cB }));
      p.position.set(((k % 4) - 1.5) * 0.55, 0, k < 4 ? 0.45 : -0.45);
      root.add(p);
      packets.push(p);
    }
    handles.packets = packets;
  } else if (variant === 'spatial_grid') {
    const planeGeo = new THREE.PlaneGeometry(8.2, 6.4, 28, 22);
    planeGeo.rotateX(-Math.PI / 2.25);
    const posAttr = planeGeo.attributes.position as THREE.BufferAttribute;
    handles.basePos = new Float32Array(posAttr.array);
    handles.dynamicGeo = planeGeo;
    const gridMat = new THREE.MeshBasicMaterial({ color: cA, wireframe: true, transparent: true, opacity: 0.45 });
    const mesh = new THREE.Mesh(planeGeo, gridMat);
    mesh.position.y = -0.95;
    root.add(mesh);

    const octGeo = new THREE.OctahedronGeometry(0.95, 0);
    const octMat = new THREE.MeshBasicMaterial({ color: cB, wireframe: true, transparent: true, opacity: 0.9 });
    const oct = new THREE.Mesh(octGeo, octMat);
    oct.position.y = 0.65;
    root.add(oct);
    handles.core = oct;
  }
}

export const ThreeSceneCanvas: React.FC<ThreeSceneCanvasProps> = ({
  variant,
  timeSec,
  width,
  height,
  accentColor,
  secondaryColor,
  style,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const handlesRef = useRef<SceneHandles | null>(null);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = width;
    canvas.height = height;

    let renderer: THREE.WebGLRenderer | null = null;
    let fallback2d = false;
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        preserveDrawingBuffer: true,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(1);
      renderer.setSize(width, height, false);
      renderer.setClearColor(0x000000, 0);
    } catch {
      fallback2d = true;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(44, width / Math.max(1, height), 0.1, 100);
    camera.position.set(0, 0.35, 6.1);
    camera.lookAt(0, 0, 0);
    const root = new THREE.Group();
    scene.add(root);

    const handles: SceneHandles = { renderer, scene, camera, root, fallback2d };
    if (!fallback2d) {
      populateScene(handles, variant, accentColor, secondaryColor);
    }
    handlesRef.current = handles;

    return () => {
      if (handlesRef.current) {
        handlesRef.current.scene.traverse((obj) => {
          const anyObj = obj as unknown as { geometry?: THREE.BufferGeometry; material?: THREE.Material | THREE.Material[] };
          if (anyObj.geometry) anyObj.geometry.dispose();
          if (Array.isArray(anyObj.material)) {
            anyObj.material.forEach((m) => m.dispose());
          } else if (anyObj.material) {
            anyObj.material.dispose();
          }
        });
        if (handlesRef.current.renderer) {
          handlesRef.current.renderer.dispose();
        }
      }
      handlesRef.current = null;
    };
  }, [variant, width, height, accentColor, secondaryColor]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const h = handlesRef.current;
    if (!canvas || !h) return;

    let glLost = false;
    try {
      glLost = Boolean(h.renderer && h.renderer.getContext()?.isContextLost());
    } catch {
      glLost = true;
    }

    if (h.fallback2d || glLost || !h.renderer) {
      drawFallback2D(canvas, variant, timeSec, width, height, accentColor, secondaryColor);
      return;
    }

    h.root.rotation.y = timeSec * 0.42;
    h.root.rotation.x = Math.sin(timeSec * 0.5) * 0.18;

    if (h.core) {
      h.core.rotation.y = -timeSec * 0.65;
      h.core.rotation.z = timeSec * 0.35;
      const pulse = 1 + Math.sin(timeSec * 2.8) * 0.06;
      h.core.scale.setScalar(pulse);
    }
    if (h.rings) {
      h.rings.forEach((ring, idx) => {
        ring.rotation.z = timeSec * (idx === 0 ? 0.55 : -0.42);
      });
    }
    if (h.layers) {
      const expand = 0.58 + 0.16 * Math.sin(timeSec * 1.4);
      h.layers.forEach((layer, idx) => {
        layer.position.y = (idx - 1.5) * expand;
        layer.rotation.y = Math.sin(timeSec * 0.8 + idx * 0.3) * 0.15;
      });
    }
    if (h.packets) {
      h.packets.forEach((p, idx) => {
        const cyc = ((timeSec * 1.15 + idx * 0.25) % 2) - 1;
        p.position.y = cyc * 1.35;
        p.rotation.x = timeSec * 2.2;
      });
    }
    if (h.dynamicGeo && h.basePos) {
      const posAttr = h.dynamicGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < posAttr.count; i++) {
        const x = h.basePos[i * 3];
        const y = h.basePos[i * 3 + 1];
        const z = h.basePos[i * 3 + 2];
        const wave = noise2D(`g_${i % 7}`, x * 0.45, z * 0.45 + timeSec * 0.55) * 0.55;
        posAttr.setY(i, y + wave);
      }
      posAttr.needsUpdate = true;
    }

    try {
      h.renderer.render(h.scene, h.camera);
    } catch {
      drawFallback2D(canvas, variant, timeSec, width, height, accentColor, secondaryColor);
    }
  }, [variant, timeSec, width, height, accentColor, secondaryColor]);

  return (
    <canvas
      key={`${variant}-${width}-${height}`}
      ref={canvasRef}
      width={width}
      height={height}
      style={{
        display: 'block',
        width,
        height,
        pointerEvents: 'none',
        ...style,
      }}
    />
  );
};
