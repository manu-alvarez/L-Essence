'use client';

import { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Points, PointMaterial } from '@react-three/drei';
import * as random from 'maath/random/dist/maath-random.esm';
import * as THREE from 'three';

interface SensoryBackgroundProps {
  themeColor: string;
}

function ParticleField({ color }: { color: string }) {
  const ref = useRef<THREE.Points>(null);
  const { pointer } = useThree();
  
  // 15000 elementos para 5000 partículas (X,Y,Z)
  const sphere = useMemo(() => random.inSphere(new Float32Array(15000), { radius: 1.5 }), []);
  
  const threeColor = useMemo(() => {
    try {
      if (color.includes('#')) return new THREE.Color(color);
      if (color.includes('purple')) return new THREE.Color('#9b59b6');
      if (color.includes('220')) return new THREE.Color('#3498db');
      if (color.includes('40')) return new THREE.Color('#e67e22');
      return new THREE.Color('#f1c40f');
    } catch {
      return new THREE.Color('#f1c40f');
    }
  }, [color]);

  useFrame((state, delta) => {
    if (ref.current) {
      // Rotación base orgánica (simulando convección de fluidos)
      ref.current.rotation.x -= delta / 15;
      ref.current.rotation.y -= delta / 20;

      // Interacción magnética fluida con el cursor (Parallax Suavizado)
      // Usamos lerp para que el movimiento sea lujoso y pesado
      const targetRotationX = (pointer.y * Math.PI) / 10;
      const targetRotationY = (pointer.x * Math.PI) / 10;
      
      ref.current.rotation.x += (targetRotationX - ref.current.rotation.x) * 0.02;
      ref.current.rotation.y += (targetRotationY - ref.current.rotation.y) * 0.02;
    }
  });

  return (
    <group rotation={[0, 0, Math.PI / 4]}>
      <Points ref={ref} positions={sphere as Float32Array} stride={3} frustumCulled={false}>
        <PointMaterial
          transparent
          color={threeColor}
          size={0.004}
          sizeAttenuation={true}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </Points>
    </group>
  );
}

export default function SensoryBackground({ themeColor }: SensoryBackgroundProps) {
  return (
    <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 0, pointerEvents: 'auto', opacity: 0.8 }}>
      <Canvas camera={{ position: [0, 0, 1] }}>
        <ParticleField color={themeColor} />
      </Canvas>
    </div>
  );
}
