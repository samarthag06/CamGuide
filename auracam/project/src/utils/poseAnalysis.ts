import { PoseLandmarkerResult, NormalizedLandmark } from '@mediapipe/tasks-vision';

export interface PostureFeedback {
  shoulderLevel: string;
  spinePosture: string;
  headTilt: string;
  overall: string;
}

const POSE_LANDMARKS = {
  NOSE: 0,
  LEFT_EYE_INNER: 1,
  LEFT_EYE: 2,
  LEFT_EYE_OUTER: 3,
  RIGHT_EYE_INNER: 4,
  RIGHT_EYE: 5,
  RIGHT_EYE_OUTER: 6,
  LEFT_EAR: 7,
  RIGHT_EAR: 8,
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_HIP: 23,
  RIGHT_HIP: 24
};

export const analyzePose = (result: PoseLandmarkerResult): PostureFeedback => {
  if (!result.landmarks || result.landmarks.length === 0) {
    return {
      shoulderLevel: 'No pose detected',
      spinePosture: 'No pose detected',
      headTilt: 'No pose detected',
      overall: 'Position yourself in frame'
    };
  }

  const landmarks = result.landmarks[0];

  const leftShoulder = landmarks[POSE_LANDMARKS.LEFT_SHOULDER];
  const rightShoulder = landmarks[POSE_LANDMARKS.RIGHT_SHOULDER];
  const leftHip = landmarks[POSE_LANDMARKS.LEFT_HIP];
  const rightHip = landmarks[POSE_LANDMARKS.RIGHT_HIP];
  const leftEye = landmarks[POSE_LANDMARKS.LEFT_EYE];
  const rightEye = landmarks[POSE_LANDMARKS.RIGHT_EYE];

  const shoulderLevel = analyzeShoulderLevel(leftShoulder, rightShoulder);
  const spinePosture = analyzeSpinePosture(leftShoulder, rightShoulder, leftHip, rightHip);
  const headTilt = analyzeHeadTilt(leftEye, rightEye);

  let overall = 'Perfect posture!';
  if (shoulderLevel !== 'Good' || spinePosture !== 'Good' || headTilt !== 'Good') {
    overall = 'Adjust your posture';
  }

  return {
    shoulderLevel: shoulderLevel === 'Good' ? '✓ Shoulders level' : shoulderLevel,
    spinePosture: spinePosture === 'Good' ? '✓ Spine aligned' : spinePosture,
    headTilt: headTilt === 'Good' ? '✓ Head straight' : headTilt,
    overall
  };
};

const analyzeShoulderLevel = (
  leftShoulder: NormalizedLandmark,
  rightShoulder: NormalizedLandmark
): string => {
  const yDiff = Math.abs(leftShoulder.y - rightShoulder.y);

  if (yDiff < 0.03) {
    return 'Good';
  } else if (yDiff < 0.06) {
    return leftShoulder.y < rightShoulder.y ? 'Level left shoulder' : 'Level right shoulder';
  } else {
    return 'Level your shoulders';
  }
};

const analyzeSpinePosture = (
  leftShoulder: NormalizedLandmark,
  rightShoulder: NormalizedLandmark,
  leftHip: NormalizedLandmark,
  rightHip: NormalizedLandmark
): string => {
  const shoulderMidY = (leftShoulder.y + rightShoulder.y) / 2;
  const shoulderMidX = (leftShoulder.x + rightShoulder.x) / 2;
  const hipMidY = (leftHip.y + rightHip.y) / 2;
  const hipMidX = (leftHip.x + rightHip.x) / 2;

  const deltaX = Math.abs(shoulderMidX - hipMidX);
  const deltaY = Math.abs(shoulderMidY - hipMidY);

  const angle = Math.atan2(deltaX, deltaY) * (180 / Math.PI);

  if (angle < 10) {
    return 'Good';
  } else if (angle < 20) {
    return 'Stand up straighter';
  } else {
    return 'Stand up straight';
  }
};

const analyzeHeadTilt = (
  leftEye: NormalizedLandmark,
  rightEye: NormalizedLandmark
): string => {
  const yDiff = Math.abs(leftEye.y - rightEye.y);

  if (yDiff < 0.02) {
    return 'Good';
  } else if (yDiff < 0.04) {
    return 'Straighten your head';
  } else {
    return leftEye.y < rightEye.y ? 'Tilt head right' : 'Tilt head left';
  }
};

export const getBoundingBox = (landmarks: NormalizedLandmark[]) => {
  if (landmarks.length === 0) return null;

  let minX = 1, minY = 1, maxX = 0, maxY = 0;

  landmarks.forEach(landmark => {
    minX = Math.min(minX, landmark.x);
    minY = Math.min(minY, landmark.y);
    maxX = Math.max(maxX, landmark.x);
    maxY = Math.max(maxY, landmark.y);
  });

  return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
};
