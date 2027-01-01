import React from 'react';
import { interpolate, spring } from 'remotion';

export interface CameraRigProps {
  cameraPreset?: 'static' | 'zoom_in_deep' | 'zoom_out_reveal' | 'pan_left' | 'pan_right' | 'ken_burns' | 'focus_target';
  cameraFocus?: { x?: number; y?: number; scale?: number };
  triggerWord?: string;
  audioData?: any;
  localFrame: number;
  durationFrames: number;
  fps: number;
  children: React.ReactNode;
}

export const CameraRig: React.FC<CameraRigProps> = ({
  cameraPreset = 'ken_burns',
  cameraFocus,
  localFrame,
  durationFrames,
  fps,
  children,
}) => {
  const progress = Math.min(1, Math.max(0, localFrame / Math.max(1, durationFrames)));
  const smoothProg = spring({ frame: localFrame, fps, config: { damping: 22, stiffness: 80 } });

  let scale = 1.0;
  let translateX = 0;
  let translateY = 0;
  let originX = '50%';
  let originY = '50%';

  if (cameraPreset === 'zoom_in_deep') {
    scale = interpolate(smoothProg, [0, 1], [1.0, 2.5]);
  } else if (cameraPreset === 'zoom_out_reveal') {
    scale = interpolate(smoothProg, [0, 1], [1.8, 1.0]);
  } else if (cameraPreset === 'pan_left') {
    scale = 1.2;
    translateX = interpolate(smoothProg, [0, 1], [30, -30]);
  } else if (cameraPreset === 'pan_right') {
    scale = 1.2;
    translateX = interpolate(smoothProg, [0, 1], [-30, 30]);
  } else if (cameraPreset === 'ken_burns') {
    scale = interpolate(progress, [0, 1], [1.0, 1.15]);
    translateX = interpolate(progress, [0, 1], [0, 15]);
    translateY = interpolate(progress, [0, 1], [0, -10]);
  } else if (cameraPreset === 'focus_target' && cameraFocus) {
    scale = cameraFocus.scale || 1.8;
    originX = `${cameraFocus.x ?? 50}%`;
    originY = `${cameraFocus.y ?? 50}%`;
  }

  const clampedScale = Math.max(0.85, Math.min(1.35, scale));

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        willChange: 'transform',
        transform: `translate3d(${translateX.toFixed(1)}px, ${translateY.toFixed(1)}px, 0px) scale(${clampedScale.toFixed(4)})`,
        transformOrigin: `${originX} ${originY}`,
        opacity: Math.max(0.15, Math.min(1, 1)),
        width: '100%',
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {children}
    </div>
  );
};
