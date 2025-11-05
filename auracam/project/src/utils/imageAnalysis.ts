export interface ImageQualityScore {
  brightness: number;
  contrast: number;
  clipping: number;
  sharpness: number;
  overall: number;
}

export const analyzeImageQuality = (
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  video: HTMLVideoElement
): ImageQualityScore => {
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;

  ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const data = imageData.data;

  const histogram = new Array(256).fill(0);
  let totalPixels = 0;
  let overexposed = 0;
  let underexposed = 0;

  for (let i = 0; i < data.length; i += 4) {
    const grayscale = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    histogram[grayscale]++;
    totalPixels++;

    if (grayscale > 250) overexposed++;
    if (grayscale < 5) underexposed++;
  }

  const mean = histogram.reduce((sum, count, value) => sum + count * value, 0) / totalPixels;

  const variance = histogram.reduce((sum, count, value) =>
    sum + count * Math.pow(value - mean, 2), 0
  ) / totalPixels;
  const stdDev = Math.sqrt(variance);

  const brightness = Math.max(0, Math.min(100, (mean / 255) * 100));
  const contrast = Math.max(0, Math.min(100, (stdDev / 128) * 100));
  const clippingPenalty = ((overexposed + underexposed) / totalPixels) * 100;
  const clipping = Math.max(0, 100 - clippingPenalty * 2);

  const sharpness = calculateSharpness(imageData);

  // Optimal photo conditions scoring:
  // 1. Brightness: Sweet spot between 40-70% (not too dark, not too bright)
  const brightnessScore = brightness >= 40 && brightness <= 70 ? 100 : 
                         Math.max(0, 100 - Math.abs(brightness - 55) * 2);

  // 2. Contrast: Moderate contrast 30-60% (not flat, not harsh)
  const contrastScore = contrast >= 30 && contrast <= 60 ? 100 :
                       Math.max(0, 100 - Math.abs(contrast - 45) * 1.5);

  // 3. Exposure: Penalize clipping heavily (overexposed/underexposed areas)
  const exposureScore = Math.max(0, 100 - clippingPenalty * 3);

  // 4. Sharpness: Reward clear details
  const sharpnessScore = sharpness;

  // Overall score: Weighted combination for optimal photo conditions
  const overall = (brightnessScore * 0.4 + contrastScore * 0.3 + 
                  exposureScore * 0.2 + sharpnessScore * 0.1);

  return {
    brightness: Math.round(brightness),
    contrast: Math.round(contrast),
    clipping: Math.round(clipping),
    sharpness: Math.round(sharpness),
    overall: Math.round(overall)
  };
};

const calculateSharpness = (imageData: ImageData): number => {
  const { data, width, height } = imageData;
  const grayscale = new Array(width * height);

  for (let i = 0; i < data.length; i += 4) {
    const idx = i / 4;
    grayscale[idx] = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
  }

  let laplacianSum = 0;
  let count = 0;

  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * width + x;
      const laplacian = Math.abs(
        -grayscale[idx - width - 1] - grayscale[idx - width] - grayscale[idx - width + 1] -
        grayscale[idx - 1] + 8 * grayscale[idx] - grayscale[idx + 1] -
        grayscale[idx + width - 1] - grayscale[idx + width] - grayscale[idx + width + 1]
      );
      laplacianSum += laplacian;
      count++;
    }
  }

  const variance = laplacianSum / count;
  return Math.max(0, Math.min(100, (variance / 50) * 100));
};

export interface ScanFrame {
  score: ImageQualityScore;
  yaw: number | null;
  pitch: number | null;
  roll: number | null;
  timestamp: number;
}

export const findBestDirection = (frames: ScanFrame[]): ScanFrame | null => {
  if (frames.length === 0) return null;

  const best = frames.reduce((best, current) => {
    return current.score.overall > best.score.overall ? current : best;
  });

  console.log(`Best frame selected: Score=${best.score.overall}, Pitch=${best.pitch}, Yaw=${best.yaw}, Roll=${best.roll}`);

  return best;
};

export const calculateDirectionArrow = (
  currentYaw: number | null,
  currentroll: number | null,
  targetYaw: number | null,
  targetroll: number | null
): { direction: string; distance: number; isAligned: boolean } | null => {
  if (currentYaw === null || targetYaw === null || currentroll === null || targetroll === null) {
    return null;
  }

  const alignmentThreshold = 8;

  const yawDiff = targetYaw - currentYaw;
  const rollDiff = targetroll - currentroll;
  const yawDistance = Math.abs(yawDiff);
  const rollDistance = Math.abs(rollDiff);

  const isYawAligned = yawDistance < alignmentThreshold;
  const isRollAligned = rollDistance < alignmentThreshold;
  const isAligned = isYawAligned && isRollAligned;

  if (isAligned) {
    return { direction: 'aligned', distance: Math.max(yawDistance, rollDistance), isAligned: true };
  }

  // Choose dominant axis for clearer guidance
  if (!isYawAligned && yawDistance >= rollDistance) {
    const direction = yawDiff > 0 ? 'left' : 'right';
    return { direction, distance: yawDistance, isAligned: false };
  }

  const direction = rollDiff > 0 ? 'up' : 'down';
  return { direction, distance: rollDistance, isAligned: false };
};
