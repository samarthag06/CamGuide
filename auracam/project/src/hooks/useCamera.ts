import { useEffect, useRef, useState } from 'react';

export const useCamera = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isRequestingPermission, setIsRequestingPermission] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    const startCamera = async () => {
      try {
        console.log('Requesting camera access...');
        
        // Comprehensive browser and camera API detection
        console.log('Browser detection:', {
          userAgent: navigator.userAgent,
          hasMediaDevices: !!navigator.mediaDevices,
          hasGetUserMedia: !!navigator.getUserMedia,
          hasWebkitGetUserMedia: !!navigator.webkitGetUserMedia,
          hasMozGetUserMedia: !!navigator.mozGetUserMedia,
          isSecureContext: window.isSecureContext,
          protocol: window.location.protocol
        });
        
        // Check if we're in a secure context (HTTPS or localhost)
        if (!window.isSecureContext && window.location.protocol !== 'http:') {
          throw new Error('Camera access requires HTTPS or localhost. Please use HTTPS or try from localhost.');
        }
        
        // Special handling for mobile browsers on HTTP
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        if (isMobile && !window.isSecureContext) {
          console.log('Mobile browser detected on HTTP - camera may not work');
          // Continue anyway - some mobile browsers allow camera on HTTP for localhost
        }
        
        // Check if any camera API is available
        const hasModernAPI = navigator.mediaDevices && navigator.mediaDevices.getUserMedia;
        const hasLegacyAPI = navigator.getUserMedia || navigator.webkitGetUserMedia || navigator.mozGetUserMedia;
        
        if (!hasModernAPI && !hasLegacyAPI) {
          throw new Error('No camera API available. Please update your browser or try a different browser.');
        }
        
        // Check if we're on mobile and provide specific guidance
        if (isMobile) {
          console.log('Mobile device detected, requesting camera permissions...');
        }
        
        // Try different camera constraints for mobile
        let stream;
        
        if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
          // Modern browsers with mediaDevices
          try {
            // First try with environment camera (back camera)
            stream = await navigator.mediaDevices.getUserMedia({
              video: {
                facingMode: 'environment',
                width: { ideal: 1920 },
                height: { ideal: 1080 }
              },
              audio: false
            });
          } catch (envError) {
            console.log('Environment camera failed, trying user camera...');
            try {
              // Fallback to user camera (front camera)
              stream = await navigator.mediaDevices.getUserMedia({
                video: {
                  facingMode: 'user',
                  width: { ideal: 1280 },
                  height: { ideal: 720 }
                },
                audio: false
              });
            } catch (userError) {
              console.log('User camera failed, trying basic camera...');
              // Final fallback - basic camera without constraints
              stream = await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false
              });
            }
          }
        } else {
          // Legacy browsers - try old getUserMedia API
          console.log('Using legacy getUserMedia API...');
          const getUserMedia = navigator.getUserMedia || navigator.webkitGetUserMedia || navigator.mozGetUserMedia;
          
          if (getUserMedia) {
            stream = await new Promise((resolve, reject) => {
              getUserMedia.call(navigator, { video: true, audio: false }, resolve, reject);
            });
          } else {
            throw new Error('No camera API available on this browser');
          }
        }

        console.log('Camera stream obtained');
        
        // Wait for video element to be available
        const waitForVideoElement = () => {
          return new Promise<void>((resolve) => {
            const checkVideo = () => {
              if (videoRef.current) {
                console.log('Video element found!');
                resolve();
              } else {
                console.log('Waiting for video element...');
                setTimeout(checkVideo, 50);
              }
            };
            checkVideo();
          });
        };
        
        await waitForVideoElement();
        
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          streamRef.current = stream;
          
          // Set streaming state immediately
          console.log('Setting isStreaming to true immediately...');
          setIsStreaming(true);
          console.log('Camera streaming started immediately.');
          
          // Listen for video events
          videoRef.current.onloadedmetadata = () => {
            console.log('Video metadata loaded');
            console.log('Video dimensions:', videoRef.current?.videoWidth, 'x', videoRef.current?.videoHeight);
          };
          
          videoRef.current.oncanplay = () => {
            console.log('Video can play');
          };
        } else {
          console.error('videoRef.current is still null after waiting!');
          // Even if video element is null, we have the stream, so set streaming to true
          console.log('Setting isStreaming to true despite null video element...');
          setIsStreaming(true);
        }
      } catch (err) {
        console.error('Camera access error:', err);
        const errorMessage = err instanceof Error ? err.message : 'Failed to access camera';
        setError(errorMessage);
      }
    };

    startCamera();

    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const requestCameraPermission = async () => {
    setIsRequestingPermission(true);
    setError(null);
    
    try {
      console.log('Manually requesting camera permission...');
      
      // Log available APIs for debugging
      console.log('Available camera APIs:', {
        mediaDevices: !!navigator.mediaDevices,
        getUserMedia: !!navigator.getUserMedia,
        webkitGetUserMedia: !!navigator.webkitGetUserMedia,
        mozGetUserMedia: !!navigator.mozGetUserMedia
      });
      
      let stream;
      
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        // Modern API
        console.log('Using modern mediaDevices API...');
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false
        });
      } else {
        // Legacy API
        const getUserMedia = navigator.getUserMedia || navigator.webkitGetUserMedia || navigator.mozGetUserMedia;
        if (getUserMedia) {
          console.log('Using legacy getUserMedia API...');
          stream = await new Promise((resolve, reject) => {
            getUserMedia.call(navigator, { video: true, audio: false }, resolve, reject);
          });
        } else {
          throw new Error('No camera API available. Please update your browser.');
        }
      }
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
        setIsStreaming(true);
        console.log('Camera permission granted and stream started');
      }
    } catch (err) {
      console.error('Manual camera permission failed:', err);
      setError(err instanceof Error ? err.message : 'Failed to access camera');
    } finally {
      setIsRequestingPermission(false);
    }
  };

  return { videoRef, isStreaming, error, isRequestingPermission, requestCameraPermission };
};
