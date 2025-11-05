import { useEffect, useRef } from 'react';
import { PoseLandmarkerResult } from '@mediapipe/tasks-vision';
import {
  drawRuleOfThirdsGrid,
  drawHorizonLine,
  drawPoseSkeleton,
  drawDirectionArrow,
  drawCompositionGuide
} from '../utils/canvasDrawing';

interface CameraViewProps {
  videoRef: React.RefObject<HTMLVideoElement>;
  poseResult: PoseLandmarkerResult | null;
  showGrid: boolean;
  showPose: boolean;
  showComposition: boolean;
  roll: number | null;
  directionArrow: { direction: string; distance: number; isAligned: boolean } | null;
}

export const CameraView = ({
  videoRef,
  poseResult,
  showGrid,
  showPose,
  showComposition,
  roll,
  directionArrow
}: CameraViewProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const video = videoRef.current;

    if (!canvas || !video) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateCanvas = () => {
      if (video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (showGrid) {
          drawRuleOfThirdsGrid(ctx, canvas.width, canvas.height);
        }

        if (roll !== null) {
          drawHorizonLine(ctx, canvas.width, canvas.height, roll);
        }

        if (showPose && poseResult) {
          drawPoseSkeleton(ctx, poseResult, canvas.width, canvas.height);
        }

        if (showComposition && poseResult) {
          drawCompositionGuide(ctx, poseResult, canvas.width, canvas.height);
        }

        if (directionArrow) {
          drawDirectionArrow(
            ctx,
            canvas.width,
            canvas.height,
            directionArrow.direction,
            directionArrow.distance,
            directionArrow.isAligned
          );
        }
      }

      requestAnimationFrame(updateCanvas);
    };

    updateCanvas();
  }, [videoRef, poseResult, showGrid, showPose, showComposition, roll, directionArrow]);

  return (
    <div className="relative w-full h-full">
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted
        className="w-full h-full object-cover"
        style={{ backgroundColor: '#000' }}
      />
      <canvas
        ref={canvasRef}
        className="absolute top-0 left-0 w-full h-full pointer-events-none"
      />
      {/* Debug overlay */}
      <div className="absolute top-4 left-4 bg-black/70 text-white p-2 rounded text-xs">
        <div>Video Ready: {videoRef.current?.readyState || 'N/A'}</div>
        <div>Video Size: {videoRef.current?.videoWidth || 0} x {videoRef.current?.videoHeight || 0}</div>
        <div>Stream: {videoRef.current?.srcObject ? 'Yes' : 'No'}</div>
      </div>
    </div>
  );
};
