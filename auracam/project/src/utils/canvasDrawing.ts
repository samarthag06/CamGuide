import { PoseLandmarkerResult } from '@mediapipe/tasks-vision';
import { getBoundingBox } from './poseAnalysis';

export const drawRuleOfThirdsGrid = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number
) => {
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.moveTo(width / 3, 0);
  ctx.lineTo(width / 3, height);
  ctx.moveTo((2 * width) / 3, 0);
  ctx.lineTo((2 * width) / 3, height);

  ctx.moveTo(0, height / 3);
  ctx.lineTo(width, height / 3);
  ctx.moveTo(0, (2 * height) / 3);
  ctx.lineTo(width, (2 * height) / 3);
  ctx.stroke();
};

export const drawHorizonLine = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  roll: number | null
) => {
  if (roll === null) return;

  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.rotate((roll * Math.PI) / 180);

  ctx.strokeStyle = 'rgba(0, 255, 255, 0.7)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-width / 2, 0);
  ctx.lineTo(width / 2, 0);
  ctx.stroke();

  ctx.restore();
};

export const drawPoseSkeleton = (
  ctx: CanvasRenderingContext2D,
  result: PoseLandmarkerResult,
  width: number,
  height: number
) => {
  if (!result.landmarks || result.landmarks.length === 0) return;

  const landmarks = result.landmarks[0];

  ctx.fillStyle = 'rgba(0, 255, 0, 0.8)';
  landmarks.forEach(landmark => {
    ctx.beginPath();
    ctx.arc(landmark.x * width, landmark.y * height, 5, 0, 2 * Math.PI);
    ctx.fill();
  });

  const connections = [
    [11, 12], [11, 13], [13, 15], [12, 14], [14, 16],
    [11, 23], [12, 24], [23, 24],
    [23, 25], [25, 27], [24, 26], [26, 28],
    [0, 1], [1, 2], [2, 3], [0, 4], [4, 5], [5, 6]
  ];

  ctx.strokeStyle = 'rgba(0, 255, 0, 0.6)';
  ctx.lineWidth = 2;

  connections.forEach(([start, end]) => {
    if (landmarks[start] && landmarks[end]) {
      ctx.beginPath();
      ctx.moveTo(landmarks[start].x * width, landmarks[start].y * height);
      ctx.lineTo(landmarks[end].x * width, landmarks[end].y * height);
      ctx.stroke();
    }
  });
};

export const drawDirectionArrow = (
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  direction: string,
  distance: number,
  isAligned: boolean
) => {
  const centerX = width / 2;
  const centerY = height / 2;
  const arrowSize = 60;
  const fontSize = 24;

  ctx.save();
  ctx.translate(centerX, centerY);

  if (isAligned) {
    // Show success checkmark
    ctx.fillStyle = 'rgba(0, 255, 0, 0.9)';
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.textAlign = 'center';
    ctx.fillText('✅ Perfect Spot Found!', 0, 0);
  } else {
    // Show direction arrow
    ctx.fillStyle = 'rgba(255, 165, 0, 0.9)';
    ctx.strokeStyle = 'rgba(255, 69, 0, 0.9)';
    ctx.lineWidth = 4;
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.textAlign = 'center';

    let arrowText = '';
    let arrowX = 0, arrowY = 0;

    switch (direction) {
      case 'up':
        arrowText = '⬆️ Tilt Up';
        arrowY = -arrowSize;
        break;
      case 'down':
        arrowText = '⬇️ Tilt Down';
        arrowY = arrowSize;
        break;
      case 'left':
        arrowText = '↩️ Tilt Left';
        arrowX = -arrowSize;
        break;
      case 'right':
        arrowText = '↪️ Tilt Right';
        arrowX = arrowSize;
        break;
    }

    // Draw arrow line
    if (arrowX !== 0 || arrowY !== 0) {
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(arrowX, arrowY);
      ctx.stroke();

      // Draw arrowhead
      ctx.beginPath();
      ctx.moveTo(arrowX, arrowY);
      if (direction === 'up') {
        ctx.lineTo(arrowX - 15, arrowY + 20);
        ctx.lineTo(arrowX + 15, arrowY + 20);
      } else if (direction === 'down') {
        ctx.lineTo(arrowX - 15, arrowY - 20);
        ctx.lineTo(arrowX + 15, arrowY - 20);
      } else if (direction === 'left') {
        ctx.lineTo(arrowX + 20, arrowY - 15);
        ctx.lineTo(arrowX + 20, arrowY + 15);
      } else if (direction === 'right') {
        ctx.lineTo(arrowX - 20, arrowY - 15);
        ctx.lineTo(arrowX - 20, arrowY + 15);
      }
      ctx.closePath();
      ctx.fill();
    }

    // Draw direction text
    ctx.fillText(arrowText, arrowX, arrowY + (direction === 'up' ? -10 : direction === 'down' ? 40 : 10));
  }

  ctx.restore();
};

export const drawCompositionGuide = (
  ctx: CanvasRenderingContext2D,
  result: PoseLandmarkerResult,
  width: number,
  height: number
) => {
  if (!result.landmarks || result.landmarks.length === 0) return;

  const bbox = getBoundingBox(result.landmarks[0]);
  if (!bbox) return;

  const centerX = (bbox.minX + bbox.maxX) / 2 * width;
  const eyeLineY = bbox.minY * height + (bbox.height * height * 0.15);

  const targetY = height / 3;

  if (Math.abs(eyeLineY - targetY) > 20) {
    ctx.strokeStyle = 'rgba(255, 255, 0, 0.6)';
    ctx.lineWidth = 2;
    ctx.setLineDash([10, 5]);

    ctx.beginPath();
    ctx.moveTo(centerX, eyeLineY);
    ctx.lineTo(centerX, targetY);
    ctx.stroke();

    ctx.setLineDash([]);

    ctx.fillStyle = 'rgba(255, 255, 0, 0.9)';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('Move subject here', centerX + 10, targetY);
  }
};
