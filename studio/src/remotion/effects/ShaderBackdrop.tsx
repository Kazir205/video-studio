import React, { useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

interface ShaderBackdropProps {
  variant: 'ai_cyber_obsidian' | 'spatial_glass_prism';
  timeSec: number;
  width: number;
  height: number;
  accentColor: string;
  secondaryColor: string;
}

const VERT_SRC = `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 1.0);
}
`;

const FRAG_SRC = `
precision mediump float;
varying vec2 vUv;
uniform float uTime;
uniform float uVariant;
uniform vec3 uColorA;
uniform vec3 uColorB;

vec2 hash2(vec2 p) {
  p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3)));
  return -1.0 + 2.0 * fract(sin(p) * 43758.5453123);
}

// Smooth C2 quintic gradient noise (eliminates grid/block artifacts)
float gnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  float a = dot(hash2(i + vec2(0.0, 0.0)), f - vec2(0.0, 0.0));
  float b = dot(hash2(i + vec2(1.0, 0.0)), f - vec2(1.0, 0.0));
  float c = dot(hash2(i + vec2(0.0, 1.0)), f - vec2(0.0, 1.0));
  float d = dot(hash2(i + vec2(1.0, 1.0)), f - vec2(1.0, 1.0));
  return 0.5 + 0.5 * mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += a * gnoise(p);
    p = rot * p * 1.95;
    a *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = vUv;
  vec2 centered = uv - 0.5;
  float dist = length(centered);

  float t = uTime * 0.24;
  float n1 = fbm(uv * 2.2 + vec2(t, -t * 0.55));
  float n2 = fbm(uv * 3.4 + vec2(-t * 0.6, t * 0.4) + vec2(n1 * 0.85, -n1 * 0.65));
  float wave = 0.5 + 0.5 * sin(uv.x * 4.2 + uv.y * 2.8 - t * 2.0 + n1 * 3.1);

  vec3 base = uVariant > 0.5 ? vec3(0.015, 0.028, 0.060) : vec3(0.011, 0.018, 0.044);
  float ribbon = smoothstep(0.28, 0.84, mix(n2, wave, 0.42));
  vec3 aurora = mix(uColorA, uColorB, clamp(n1 * 1.15, 0.0, 1.0)) * ribbon * 0.32;

  // Fine architectural wireframe coordinate grid (pure analytic AA, WebGL1+2 safe)
  vec2 gridUv = uv * (uVariant > 0.5 ? 22.0 : 18.0) + vec2(0.0, uTime * 0.14);
  vec2 g = abs(fract(gridUv - 0.5) - 0.5);
  float line = 1.0 - smoothstep(0.0, 0.042, min(g.x, g.y));
  vec3 gridCol = uColorA * line * 0.085 * (1.0 - smoothstep(0.18, 0.72, dist));

  float vig = smoothstep(0.92, 0.14, dist);
  vec3 col = (base + aurora + gridCol) * (0.70 + 0.35 * vig);
  // Subtle film-grain dither prevents 8-bit banding in dark blues/purples
  float dither = (fract(sin(dot(uv * 900.0, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) * 0.008;
  gl_FragColor = vec4(max(col + dither, 0.0), 1.0);
}
`;

export const ShaderBackdrop: React.FC<ShaderBackdropProps> = ({
  variant,
  timeSec,
  width,
  height,
  accentColor,
  secondaryColor,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<{
    renderer: THREE.WebGLRenderer | null;
    scene: THREE.Scene;
    camera: THREE.OrthographicCamera;
    mat: THREE.ShaderMaterial | null;
    fallback: boolean;
  } | null>(null);

  // Render at half-resolution for fast WebGL fill while CSS scales seamlessly
  const renderW = Math.max(320, Math.round(width * 0.5));
  const renderH = Math.max(180, Math.round(height * 0.5));

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = renderW;
    canvas.height = renderH;

    let renderer: THREE.WebGLRenderer | null = null;
    let fallback = false;
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, preserveDrawingBuffer: true });
      renderer.setPixelRatio(1);
      renderer.setSize(renderW, renderH, false);
      renderer.setClearColor(0x000000, 0);
    } catch {
      fallback = true;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    let mat: THREE.ShaderMaterial | null = null;
    if (!fallback) {
      mat = new THREE.ShaderMaterial({
        vertexShader: VERT_SRC,
        fragmentShader: FRAG_SRC,
        uniforms: {
          uTime: { value: timeSec },
          uVariant: { value: variant === 'spatial_glass_prism' ? 1.0 : 0.0 },
          uColorA: { value: new THREE.Color(accentColor || '#06B6D4') },
          uColorB: { value: new THREE.Color(secondaryColor || '#8B5CF6') },
        },
      });
      const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
      scene.add(quad);
    }
    stateRef.current = { renderer, scene, camera, mat, fallback };

    return () => {
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
      });
      stateRef.current?.mat?.dispose();
      stateRef.current?.renderer?.dispose();
      stateRef.current = null;
    };
  }, [renderW, renderH]);

  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    const st = stateRef.current;
    if (!canvas || !st) return;
    let glLost = false;
    try {
      glLost = Boolean(st.renderer && st.renderer.getContext()?.isContextLost());
    } catch {
      glLost = true;
    }
    if (st.fallback || glLost || !st.renderer || !st.mat) {
      // Hide WebGL canvas on fallback so CSS background gradient stays crisp (never solid white)
      canvas.style.opacity = '0';
      return;
    }
    canvas.style.opacity = '1';
    st.mat.uniforms.uTime.value = timeSec;
    st.mat.uniforms.uVariant.value = variant === 'spatial_glass_prism' ? 1.0 : 0.0;
    st.mat.uniforms.uColorA.value.set(accentColor || '#06B6D4');
    st.mat.uniforms.uColorB.value.set(secondaryColor || '#8B5CF6');
    try {
      st.renderer.render(st.scene, st.camera);
    } catch {
      st.fallback = true;
      canvas.style.opacity = '0';
    }
  }, [timeSec, renderW, renderH, variant, accentColor, secondaryColor]);

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        background: `radial-gradient(circle at 50% 42%, ${accentColor}2A 0%, ${secondaryColor}18 45%, #040711 90%)`,
        pointerEvents: 'none',
      }}
    >
      <canvas
        key={`${renderW}x${renderH}`}
        ref={canvasRef}
        width={renderW}
        height={renderH}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
