import { useState, useRef, useEffect } from 'react';
import { useCamera } from './hooks/useCamera';
import { usePoseDetection } from './hooks/usePoseDetection';
import { useDeviceOrientation } from './hooks/useDeviceOrientation';
import { CameraView } from './components/CameraView';
import { Controls, AppMode } from './components/Controls';
import { FeedbackPanel } from './components/FeedbackPanel';
import {
  analyzeImageQuality,
  ImageQualityScore,
  ScanFrame,
  findBestDirection,
  calculateDirectionArrow
} from './utils/imageAnalysis';
import { analyzePose, PostureFeedback } from './utils/poseAnalysis';
import { Camera } from 'lucide-react';

function App() {
  const { videoRef, isStreaming, error, isRequestingPermission, requestCameraPermission } = useCamera();
  const { poseResult, isReady: isPoseReady } = usePoseDetection(videoRef.current);
  const { orientation } = useDeviceOrientation();

  const [mode, setMode] = useState<AppMode>('idle');
  const [qualityScore, setQualityScore] = useState<ImageQualityScore | null>(null);
  const [postureFeedback, setPostureFeedback] = useState<PostureFeedback | null>(null);
  const [scanFrames, setScanFrames] = useState<ScanFrame[]>([]);
  const [bestFrame, setBestFrame] = useState<ScanFrame | null>(null);
  const [directionArrow, setDirectionArrow] = useState<{ direction: string; distance: number; isAligned: boolean } | null>(null);
  
  const [forceContinue, setForceContinue] = useState(false);

  const analysisCanvasRef = useRef<HTMLCanvasElement>(document.createElement('canvas'));
  const analysisCtxRef = useRef<CanvasRenderingContext2D | null>(
    analysisCanvasRef.current.getContext('2d')
  );
  const lastAnalysisTime = useRef<number>(0);
  const scanIntervalRef = useRef<number>();
  
  // Use transformed orientation (from hook with quaternion) to match UI exactly
  const transformedOrientationRef = useRef<{ alpha: number | null; beta: number | null; gamma: number | null }>({
    alpha: null,
    beta: null,
    gamma: null
  });

  // Force continue after 10 seconds if stuck
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!isStreaming || !isPoseReady) {
        console.log('Forcing app to continue after timeout...');
        setForceContinue(true);
      }
    }, 10000);

    return () => clearTimeout(timer);
  }, [isStreaming, isPoseReady]);

  // Debug logging
  useEffect(() => {
    console.log('App state changed:', { isStreaming, isPoseReady, forceContinue });
    console.log('isStreaming type:', typeof isStreaming, 'value:', isStreaming);
  }, [isStreaming, isPoseReady, forceContinue]);

  useEffect(() => {
    if (!videoRef.current || !analysisCtxRef.current) return;

    const analyzeFrame = () => {
      const now = performance.now();
      if (now - lastAnalysisTime.current < 500) return;
      lastAnalysisTime.current = now;

      if (videoRef.current && analysisCtxRef.current) {
        const score = analyzeImageQuality(
          analysisCanvasRef.current,
          analysisCtxRef.current,
          videoRef.current
        );
        setQualityScore(score);
      }
    };

    const interval = setInterval(analyzeFrame, 200);
    return () => clearInterval(interval);
  }, [videoRef]);

  useEffect(() => {
    if (poseResult) {
      const feedback = analyzePose(poseResult);
      setPostureFeedback(feedback);
    }
  }, [poseResult]);

  // Keep a ref in sync with the transformed orientation from the hook
  useEffect(() => {
    transformedOrientationRef.current = {
      alpha: orientation.alpha,
      beta: orientation.beta,
      gamma: orientation.gamma
    };
  }, [orientation]);

  useEffect(() => {
    if (mode === 'scanning') {
      setScanFrames([]);
      setBestFrame(null);

      scanIntervalRef.current = window.setInterval(() => {
        if (videoRef.current && analysisCtxRef.current) {
          // Always analyze the current frame, even if qualityScore is null
          const score = analyzeImageQuality(
            analysisCanvasRef.current,
            analysisCtxRef.current,
            videoRef.current
          );
          
          // Update the quality score display during scanning
          setQualityScore(score);
          
          // Capture transformed orientation data (same as UI display)
          const currentYaw = transformedOrientationRef.current.alpha;
          const currentPitch = transformedOrientationRef.current.beta;
          const currentRoll = transformedOrientationRef.current.gamma;
          
          const frame: ScanFrame = {
            score: score,
            yaw: currentYaw,
            pitch: currentPitch,
            roll: currentRoll,
            timestamp: Date.now()
          };
          
          // Check if orientation data is valid
          if (currentYaw === null || currentPitch === null) {
            console.log('WARNING: Orientation data is null during scanning!');
          }
          
          setScanFrames(prev => {
            const updated = [...prev, frame];
            console.log(`Scanning frame ${updated.length}/60 - Score: ${score.overall}, Yaw: ${currentYaw}, Pitch: ${currentPitch}, Roll: ${currentRoll}`);
            
            // Check if orientation data is changing
            if (updated.length > 1) {
              const prevFrame = updated[updated.length - 2];
              if (prevFrame.yaw === currentYaw && prevFrame.pitch === currentPitch) {
                console.log('WARNING: Orientation data is not changing!');
              }
            }
            
            if (updated.length >= 60) {
              const best = findBestDirection(updated);
              setBestFrame(best);
              setMode('idle');
              console.log('Scan complete! Best frame:', best);
              if (best) {
                console.log('Best frame pitch:', best.pitch, 'Best frame yaw:', best.yaw, 'Best Frame roll:', best.roll);
              }
              return updated;
            }
            return updated;
          });
        }
      }, 200);
    } else {
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current);
      }
    }

    return () => {
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current);
      }
    };
  }, [mode, videoRef]);

  useEffect(() => {
    if (mode === 'guiding' && bestFrame) {
      // Check if orientation data is available
      if (orientation.alpha === null || orientation.gamma === null) {
        console.log('WARNING: Orientation data is null during guiding!');
        setDirectionArrow(null);
        return;
      }
      
      const arrow = calculateDirectionArrow(
        orientation.alpha,
        orientation.gamma,
        bestFrame.yaw,
        bestFrame.roll
      );
      setDirectionArrow(arrow);
    } else {
      setDirectionArrow(null);
    }
  }, [mode, bestFrame, orientation]);

  const handleReset = () => {
    setMode('idle');
    setScanFrames([]);
    setBestFrame(null);
    setDirectionArrow(null);
  };

  const scanProgress = mode === 'scanning' ? Math.min(100, Math.round((scanFrames.length / 60) * 100)) : 0;

  if (error) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-2 sm:p-4">
        <div className="bg-red-500/20 border border-red-500 rounded-xl sm:rounded-2xl p-4 sm:p-8 max-w-md text-center">
          <Camera className="mx-auto mb-3 sm:mb-4 text-red-500 w-8 h-8 sm:w-12 sm:h-12" />
          <h2 className="text-lg sm:text-xl font-bold text-white mb-2">Camera Access Error</h2>
          <p className="text-gray-300 text-sm sm:text-base">{error}</p>
          <div className="mt-3 sm:mt-4 space-y-2 text-xs sm:text-sm text-gray-400">
            <p><strong>For Laptop:</strong> Grant camera permissions and refresh</p>
            <p><strong>For Mobile:</strong> Try these steps:</p>
            <ul className="ml-2 sm:ml-4 list-disc space-y-1 text-xs">
              <li>Use laptop camera for full testing (recommended)</li>
              <li>Try Safari browser instead of Chrome</li>
              <li>Update Chrome to the latest version</li>
              <li>Check if camera permissions are blocked in browser settings</li>
              <li>Try incognito/private mode</li>
            </ul>
            <p><strong>Alternative:</strong> Use laptop camera for testing</p>
            <p className="text-xs text-gray-500 mt-2">
              Browser: {navigator.userAgent.split(' ')[0]} | 
              Protocol: {window.location.protocol} | 
              Secure: {window.isSecureContext ? 'Yes' : 'No'}
            </p>
            {!window.isSecureContext && (
              <p className="text-yellow-400 text-xs sm:text-sm mt-2">
                ⚠️ Camera requires HTTPS. Try: <code className="bg-gray-700 px-1 rounded text-xs">https://192.168.31.151:5173</code>
              </p>
            )}
          </div>
          <div className="mt-3 sm:mt-4 space-x-2 flex flex-col sm:flex-row gap-2">
            <button 
              onClick={() => window.location.reload()} 
              className="px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-xs sm:text-sm"
            >
              Try Again
            </button>
            <button 
              onClick={requestCameraPermission}
              disabled={isRequestingPermission}
              className="px-3 sm:px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 text-xs sm:text-sm"
            >
              {isRequestingPermission ? 'Requesting...' : 'Request Camera'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  if ((!isStreaming || !isPoseReady) && !forceContinue) {
    return (
      <div className="min-h-screen bg-gray-900 flex items-center justify-center p-4">
        <div className="text-center">
          <Camera className="mx-auto mb-3 sm:mb-4 text-blue-500 animate-pulse w-12 h-12 sm:w-16 sm:h-16" />
          <h2 className="text-lg sm:text-2xl font-bold text-white mb-2">Initializing AuraCam</h2>
          <p className="text-gray-400 text-sm sm:text-base">Loading camera and AI models...</p>
          <div className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-500">
            <p>Camera: {isStreaming ? '✅ Ready' : '⏳ Loading...'}</p>
            <p>AI Models: {isPoseReady ? '✅ Ready' : '⏳ Loading...'}</p>
          </div>
          {error && (
            <div className="mt-3 sm:mt-4 p-3 sm:p-4 bg-red-500/20 border border-red-500 rounded-lg">
              <p className="text-red-300 text-xs sm:text-sm">{error}</p>
            </div>
          )}
          <div className="mt-3 sm:mt-4 text-xs text-gray-600">
            <p>Debug: isStreaming={String(isStreaming)}, isPoseReady={String(isPoseReady)}</p>
          </div>
          <button 
            onClick={() => setForceContinue(true)} 
            className="mt-3 sm:mt-4 px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-xs sm:text-sm"
          >
            Continue Anyway
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black">
      <CameraView
        videoRef={videoRef}
        poseResult={poseResult}
        showGrid={mode !== 'scanning'}
        showPose={mode !== 'scanning'}
        showComposition={mode === 'idle'}
        roll={orientation.gamma}
        directionArrow={directionArrow}
      />

      <FeedbackPanel
        mode={mode}
        qualityScore={qualityScore}
        postureFeedback={postureFeedback}
        scanProgress={scanProgress}
        isScanning={mode === 'scanning'}
        orientation={orientation}
      />

      <Controls
        mode={mode}
        onModeChange={setMode}
        onReset={handleReset}
      />

      <div className="absolute top-2 right-2 sm:top-4 sm:right-4 bg-black/70 backdrop-blur-md rounded-full px-2 sm:px-4 py-1 sm:py-2">
        <h1 className="text-white font-bold text-sm sm:text-lg">AuraCam</h1>
      </div>
    </div>
  );
}

export default App;
