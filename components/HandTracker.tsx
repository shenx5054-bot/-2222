
import React, { useEffect, useRef, useState } from 'react';
import { HandData } from '../types';

interface HandTrackerProps {
  onHandUpdate: (data: HandData) => void;
}

const HandTracker: React.FC<HandTrackerProps> = ({ onHandUpdate }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    let hands: any = null;
    let camera: any = null;

    const loadMediaPipe = async () => {
      // We load MediaPipe via script tags for simplicity in this environment
      const scriptHands = document.createElement('script');
      scriptHands.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js';
      scriptHands.async = true;
      document.body.appendChild(scriptHands);

      const scriptCamera = document.createElement('script');
      scriptCamera.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js';
      scriptCamera.async = true;
      document.body.appendChild(scriptCamera);

      scriptHands.onload = () => {
        // @ts-ignore
        hands = new window.Hands({
          locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
        });

        hands.setOptions({
          maxNumHands: 1,
          modelComplexity: 1,
          minDetectionConfidence: 0.5,
          minTrackingConfidence: 0.5
        });

        hands.onResults((results: any) => {
          if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            const landmarks = results.multiHandLandmarks[0];
            
            // Heuristic for "Open Hand": distance between fingertips and palm
            const wrist = landmarks[0];
            const middleTip = landmarks[12];
            const distance = Math.sqrt(
              Math.pow(wrist.x - middleTip.x, 2) + 
              Math.pow(wrist.y - middleTip.y, 2)
            );
            
            const isOpen = distance > 0.4; // Threshold for open hand vs fist
            const posX = (wrist.x - 0.5) * 2; // Normalize to -1 to 1
            const posY = (wrist.y - 0.5) * -2; // Normalize to -1 to 1

            onHandUpdate({
              isOpen,
              position: { x: posX, y: posY },
              detected: true
            });
          } else {
            onHandUpdate({ isOpen: false, position: { x: 0, y: 0 }, detected: false });
          }
        });

        if (videoRef.current) {
          // @ts-ignore
          camera = new window.Camera(videoRef.current, {
            onFrame: async () => {
              await hands.send({ image: videoRef.current! });
            },
            width: 640,
            height: 480
          });
          camera.start();
          setActive(true);
        }
      };
    };

    loadMediaPipe();

    return () => {
      if (camera) camera.stop();
      if (hands) hands.close();
    };
  }, []);

  return (
    <div className="fixed bottom-4 right-4 w-48 h-36 bg-black/50 border-2 border-yellow-600 rounded-lg overflow-hidden z-50 pointer-events-none opacity-80">
      <video ref={videoRef} className="w-full h-full object-cover grayscale brightness-125" playsInline muted />
      {!active && (
        <div className="absolute inset-0 flex items-center justify-center text-xs text-yellow-500 font-cinzel">
          Loading Vision...
        </div>
      )}
    </div>
  );
};

export default HandTracker;
