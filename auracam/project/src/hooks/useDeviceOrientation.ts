import { useEffect, useState } from 'react';

export interface OrientationData {
  alpha: number | null;
  beta: number | null;
  gamma: number | null;
}

export const useDeviceOrientation = () => {
  const [orientation, setOrientation] = useState<OrientationData>({
    alpha: null,
    beta: null,
    gamma: null
  });
  const [isSupported, setIsSupported] = useState(false);

  // Quaternion helpers
  const toQuaternion = (alphaDeg: number, betaDeg: number, gammaDeg: number) => {
    const _x = (betaDeg * Math.PI) / 180;  // pitch
    const _y = (gammaDeg * Math.PI) / 180; // roll
    const _z = (alphaDeg * Math.PI) / 180; // yaw

    const cX = Math.cos(_x / 2);
    const cY = Math.cos(_y / 2);
    const cZ = Math.cos(_z / 2);
    const sX = Math.sin(_x / 2);
    const sY = Math.sin(_y / 2);
    const sZ = Math.sin(_z / 2);

    return {
      w: cX * cY * cZ - sX * sY * sZ,
      x: sX * cY * cZ - cX * sY * sZ,
      y: cX * sY * cZ + sX * cY * sZ,
      z: cX * cY * sZ + sX * sY * cZ
    };
  };

  const quaternionToEuler = (q: { w: number; x: number; y: number; z: number }) => {
    const sinr_cosp = 2 * (q.w * q.x + q.y * q.z);
    const cosr_cosp = 1 - 2 * (q.x * q.x + q.y * q.y);
    const roll = Math.atan2(sinr_cosp, cosr_cosp);

    const sinp = 2 * (q.w * q.y - q.z * q.x);
    const pitch = Math.abs(sinp) >= 1 ? Math.sign(sinp) * Math.PI / 2 : Math.asin(sinp);

    const siny_cosp = 2 * (q.w * q.z + q.x * q.y);
    const cosy_cosp = 1 - 2 * (q.y * q.y + q.z * q.z);
    const yaw = Math.atan2(siny_cosp, cosy_cosp);

    return { roll, pitch, yaw };
  };

  useEffect(() => {
    const handleOrientation = (event: DeviceOrientationEvent) => {
      const a = event.alpha;
      const b = event.beta;
      const g = event.gamma;

      if (a == null || b == null || g == null) {
        // Fallback to raw values if any is missing
        setOrientation({ alpha: a ?? null, beta: b ?? null, gamma: g ?? null });
        return;
      }

      // Convert browser Euler to quaternion, then back to Euler for consistency
      const q = toQuaternion(a, b, g);
      const e = quaternionToEuler(q);

      // Convert radians back to degrees
      const rollDeg = (e.roll * 180) / Math.PI;
      const pitchDeg = (e.pitch * 180) / Math.PI;
      const yawDeg = (e.yaw * 180) / Math.PI;

      // Expose as alpha=yaw, beta=pitch, gamma=roll to match the rest of the app
      setOrientation({
        alpha: yawDeg,
        beta: pitchDeg,
        gamma: rollDeg
      });
    };

    if ('DeviceOrientationEvent' in window) {
      setIsSupported(true);

      if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
        (DeviceOrientationEvent as any).requestPermission()
          .then((response: string) => {
            if (response === 'granted') {
              window.addEventListener('deviceorientation', handleOrientation);
            }
          })
          .catch(console.error);
      } else {
        window.addEventListener('deviceorientation', handleOrientation);
      }
    }

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation);
    };
  }, []);

  return { orientation, isSupported };
};
