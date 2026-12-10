import { Suspense, useState, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerformanceMonitor, AdaptiveDpr } from '@react-three/drei';
import { qualityProfile, type Quality } from '../lib/device';

/** Lienzo 3D común: iluminación de estudio, controles táctiles y degradación automática de calidad. */
export function Viewer({ children, quality, camera, target = [0, 0, 0], minDistance = 10, maxDistance = 220, autoRotate = false, ariaLabel }: {
  children: ReactNode; quality: Quality; camera: [number, number, number]; target?: [number, number, number];
  minDistance?: number; maxDistance?: number; autoRotate?: boolean; ariaLabel: string;
}) {
  const profile = qualityProfile(quality);
  const [dpr, setDpr] = useState(profile.dpr[1]);
  return (
    <div className="relative h-full w-full" role="img" aria-label={ariaLabel}>
      <Canvas
        dpr={[profile.dpr[0], dpr]}
        camera={{ position: camera, fov: 35, near: 0.5, far: 1000 }}
        gl={{ antialias: profile.antialias, powerPreference: 'high-performance', localClippingEnabled: true } as never}
        frameloop={autoRotate ? 'always' : 'demand'}
        onCreated={({ gl }) => { gl.localClippingEnabled = true; }}
      >
        <PerformanceMonitor onDecline={() => setDpr(Math.max(1, dpr - 0.5))} onIncline={() => setDpr(profile.dpr[1])} />
        <AdaptiveDpr pixelated />
        <hemisphereLight args={['#ffffff', '#b8c4d6', 0.9]} />
        <directionalLight position={[40, 60, 50]} intensity={1.6} />
        <directionalLight position={[-50, -20, -30]} intensity={0.5} color="#cfe3ff" />
        <directionalLight position={[0, 10, 80]} intensity={0.6} />
        <Suspense fallback={null}>{children}</Suspense>
        <OrbitControls makeDefault enableDamping dampingFactor={0.1} target={target} minDistance={minDistance} maxDistance={maxDistance} autoRotate={autoRotate} autoRotateSpeed={0.8} />
      </Canvas>
    </div>
  );
}
