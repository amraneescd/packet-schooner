import React, { useRef, useEffect, useCallback, MutableRefObject } from 'react';
import { SpeedTestState } from '../types';
import { Scene } from '../canvas/Scene';

interface OceanCanvasProps {
  speedTestState: SpeedTestState;
  sceneRef?: MutableRefObject<Scene | null>;
}

const OceanCanvas: React.FC<OceanCanvasProps> = ({ speedTestState, sceneRef }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const localSceneRef = useRef<Scene | null>(null);
  const frameCountRef = useRef(0);
  const animFrameRef = useRef<number>(0);
  const stateRef = useRef(speedTestState);
  stateRef.current = speedTestState;

  const resize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.scale(dpr, dpr);
    }

    if (localSceneRef.current) {
      localSceneRef.current.resize(rect.width);
    }
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    localSceneRef.current = new Scene(rect.width);

    // Expose scene to parent via ref
    if (sceneRef) {
      sceneRef.current = localSceneRef.current;
    }

    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      frameCountRef.current++;

      const rect = canvas.getBoundingClientRect();
      ctx.save();
      ctx.scale(window.devicePixelRatio || 1, window.devicePixelRatio || 1);

      if (localSceneRef.current) {
        localSceneRef.current.draw(ctx, {
          width: rect.width,
          height: rect.height,
          speedTestState: stateRef.current,
          frameCount: frameCountRef.current,
        });
      }

      ctx.restore();
      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
      window.removeEventListener('resize', resize);
    };
  }, [resize, sceneRef]);

  return (
    <canvas
      ref={canvasRef}
      className="ocean-canvas"
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
      }}
    />
  );
};

export default OceanCanvas;
