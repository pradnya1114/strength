/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';

interface WaveformProps {
  active: boolean;
  intensity: number;
}

export const Waveform: React.FC<WaveformProps> = ({ active, intensity }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationId: number;
    let offset = 0;

    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      const width = canvas.width;
      const height = canvas.height;
      const midY = height / 2;
      
      ctx.beginPath();
      ctx.strokeStyle = active ? '#00f2ff' : '#00a2ff';
      ctx.lineWidth = 3;
      ctx.shadowBlur = active ? 20 : 10;
      ctx.shadowColor = '#00f2ff';

      const amplitude = active ? 40 * intensity : 10;
      const frequency = active ? 0.05 : 0.02;

      for (let x = 0; x < width; x++) {
        const y = midY + Math.sin(x * frequency + offset) * amplitude * Math.sin(x * 0.005);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      
      ctx.stroke();

      offset += active ? 0.2 : 0.05;
      animationId = requestAnimationFrame(render);
    };

    render();
    return () => cancelAnimationFrame(animationId);
  }, [active, intensity]);

  return (
    <div className="w-full h-32 waveform-container">
      <canvas ref={canvasRef} width={800} height={128} className="w-full h-full" />
    </div>
  );
};
