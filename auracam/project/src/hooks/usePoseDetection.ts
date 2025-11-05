import { useEffect, useRef, useState } from 'react';
import { PoseLandmarker, PoseLandmarkerResult, FilesetResolver } from '@mediapipe/tasks-vision';

export const usePoseDetection = (videoElement: HTMLVideoElement | null) => {
  const [poseLandmarker, setPoseLandmarker] = useState<PoseLandmarker | null>(null);
  const [isReady, setIsReady] = useState(false);
  const [poseResult, setPoseResult] = useState<PoseLandmarkerResult | null>(null);
  const animationFrameRef = useRef<number>();

  useEffect(() => {
    const initializePoseDetection = async () => {
      try {
        console.log('Starting MediaPipe initialization...');
        const vision = await FilesetResolver.forVisionTasks(
          'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22/wasm'
        );
        console.log('MediaPipe vision resolver loaded');

        const landmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task',
            delegate: 'GPU'
          },
          runningMode: 'VIDEO',
          numPoses: 1,
          minPoseDetectionConfidence: 0.5,
          minPosePresenceConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        console.log('Pose landmarker created successfully');
        setPoseLandmarker(landmarker);
        setIsReady(true);
      } catch (error) {
        console.error('Failed to initialize pose detection:', error);
        console.log('Continuing without pose detection...');
        // Set ready to true even if pose detection fails
        setIsReady(true);
      }
    };

    initializePoseDetection();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (poseLandmarker) {
        poseLandmarker.close();
      }
    };
  }, []);

  useEffect(() => {
    if (!poseLandmarker || !videoElement || !isReady) return;

    const detectPose = () => {
      if (videoElement.readyState === videoElement.HAVE_ENOUGH_DATA) {
        const startTimeMs = performance.now();
        const result = poseLandmarker.detectForVideo(videoElement, startTimeMs);
        setPoseResult(result);
      }

      animationFrameRef.current = requestAnimationFrame(detectPose);
    };

    detectPose();

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [poseLandmarker, videoElement, isReady]);

  return { poseResult, isReady };
};
