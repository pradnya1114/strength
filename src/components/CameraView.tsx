/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState, useCallback } from 'react';
import * as poseDetection from '@tensorflow-models/pose-detection';
import { Point } from '../types';

interface CameraViewProps {
  detector: poseDetection.PoseDetector | null;
  isCapturing: boolean;
  onPunchDetected: (metrics: { speed: number; acceleration: number; extension: number; confidence: number }) => void;
  onPoseUpdate?: (pose: poseDetection.Pose) => void;
}

export const CameraView: React.FC<CameraViewProps> = ({ detector, isCapturing, onPunchDetected, onPoseUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);

  // Punch tracking state
  const lastWristPos = useRef<Point | null>(null);
  const lastFrameTime = useRef<number>(0);
  const lastVel = useRef<number>(0);
  const maxVel = useRef<number>(0);
  const maxAccel = useRef<number>(0);
  const maxExtension = useRef<number>(0);
  const isPunching = useRef<boolean>(false);

  const startCamera = async () => {
    try {
      const s = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 1280, height: 720, frameRate: 60 } 
      });
      if (videoRef.current) videoRef.current.srcObject = s;
      setStream(s);
      lastFrameTime.current = performance.now();
    } catch (err) {
      console.error("Camera error:", err);
    }
  };

  useEffect(() => {
    startCamera();
    return () => {
      stream?.getTracks().forEach(t => t.stop());
    };
  }, []);

  const detect = useCallback(async () => {
    if (!detector || !videoRef.current || videoRef.current.readyState < 2) return;

    const poses = await detector.estimatePoses(videoRef.current);
    if (poses.length > 0) {
      const pose = poses[0];
      onPoseUpdate?.(pose);
      drawPose(pose);

      if (isCapturing) {
        processPunch(pose);
      }
    }
  }, [detector, isCapturing, onPoseUpdate]);

  const processPunch = (pose: poseDetection.Pose) => {
    const rightWrist = pose.keypoints.find(k => k.name === 'right_wrist');
    const rightShoulder = pose.keypoints.find(k => k.name === 'right_shoulder');

    if (rightWrist && rightWrist.score! > 0.2 && rightShoulder) {
      const currentPos = { x: rightWrist.x, y: rightWrist.y };
      const now = performance.now();
      const dt = (now - lastFrameTime.current) / 1000;

      if (lastWristPos.current && dt > 0) {
        const dx = currentPos.x - lastWristPos.current.x;
        const dy = currentPos.y - lastWristPos.current.y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        
        const vel = dist / dt; // px/s
        const accel = (vel - lastVel.current) / dt;

        // Normalize metrics
        // Increased thresholds for higher difficulty and more varied scoring
        const normVel = Math.min(vel / 5000, 1); 
        const normAccel = Math.min(Math.abs(accel) / 20000, 1);

        // Extension: distance between shoulder and wrist
        const ext = Math.sqrt(Math.pow(rightWrist.x - rightShoulder.x, 2) + Math.pow(rightWrist.y - rightShoulder.y, 2));
        const normExt = Math.min(ext / 600, 1);

        // Lower threshold to start punch detection (300 px/s)
        if (vel > 300 && !isPunching.current) {
          isPunching.current = true;
          maxVel.current = 0;
          maxAccel.current = 0;
          maxExtension.current = 0;
        }

        if (isPunching.current) {
          maxVel.current = Math.max(maxVel.current, normVel);
          maxAccel.current = Math.max(maxAccel.current, normAccel);
          maxExtension.current = Math.max(maxExtension.current, normExt);

          // If velocity drops significantly after peak, punch ended (threshold: 600 px/s)
          if (vel < lastVel.current * 0.6 && lastVel.current > 600) {
             onPunchDetected({
                speed: maxVel.current,
                acceleration: maxAccel.current,
                extension: maxExtension.current,
                confidence: rightWrist.score || 0.8
             });
             isPunching.current = false;
          }
        }
        lastVel.current = vel;
      }
      
      lastFrameTime.current = now;
      lastWristPos.current = currentPos;
    }
  };

  const drawPose = (pose: poseDetection.Pose) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Draw skeleton
    const connections = poseDetection.util.getAdjacentPairs(poseDetection.SupportedModels.MoveNet);
    ctx.strokeStyle = '#00f2ff';
    ctx.lineWidth = 2;
    connections.forEach(([i, j]) => {
      const kp1 = pose.keypoints[i];
      const kp2 = pose.keypoints[j];
      if (kp1.score! > 0.3 && kp2.score! > 0.3) {
        ctx.beginPath();
        ctx.moveTo(kp1.x, kp1.y);
        ctx.lineTo(kp2.x, kp2.y);
        ctx.stroke();
      }
    });

    // Draw joints
    pose.keypoints.forEach(kp => {
      if (kp.score! > 0.3) {
        ctx.fillStyle = kp.name?.includes('wrist') ? '#ff0055' : '#00f2ff';
        ctx.beginPath();
        ctx.arc(kp.x, kp.y, kp.name?.includes('wrist') ? 8 : 4, 0, Math.PI * 2);
        ctx.fill();
        if (kp.name?.includes('wrist')) {
           ctx.shadowBlur = 15;
           ctx.shadowColor = '#ff0055';
           ctx.stroke();
        }
      }
    });
  };

  useEffect(() => {
    let animationId: number;
    const loop = async () => {
      await detect();
      animationId = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(animationId);
  }, [detect]);

  return (
    <div className="relative w-full aspect-video bg-black/40 rounded-2xl overflow-hidden border border-white/10 neon-border">
      <video 
        ref={videoRef} 
        autoPlay 
        playsInline 
        muted 
        className="absolute inset-0 w-full h-full object-cover scale-x-[-1]" 
      />
      <canvas 
        ref={canvasRef} 
        width={1280} 
        height={720} 
        className="absolute inset-0 w-full h-full object-cover scale-x-[-1]" 
      />
      {!stream && (
        <div className="absolute inset-0 flex items-center justify-center bg-navy/80">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-cyber-blue"></div>
        </div>
      )}
    </div>
  );
};
