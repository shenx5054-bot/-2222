
import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TreeState } from '../types';
import { FOLIAGE_COUNT, COLORS } from '../constants';
import { getRandomInSphere, getRandomOnTree } from '../utils/math';

interface FoliageProps {
  state: TreeState;
  transitionProgress: number;
}

const Foliage: React.FC<FoliageProps> = ({ state, transitionProgress }) => {
  const pointsRef = useRef<THREE.Points>(null);

  const [chaosPositions, targetPositions, colors] = useMemo(() => {
    const chaos = new Float32Array(FOLIAGE_COUNT * 3);
    const target = new Float32Array(FOLIAGE_COUNT * 3);
    const colorArr = new Float32Array(FOLIAGE_COUNT * 3);
    const colorObj = new THREE.Color();

    for (let i = 0; i < FOLIAGE_COUNT; i++) {
      const cp = getRandomInSphere(15);
      const tp = getRandomOnTree();
      
      chaos[i * 3] = cp[0];
      chaos[i * 3 + 1] = cp[1];
      chaos[i * 3 + 2] = cp[2];

      target[i * 3] = tp[0];
      target[i * 3 + 1] = tp[1];
      target[i * 3 + 2] = tp[2];

      // Blend of Emerald and Deep Green
      const mix = Math.random();
      colorObj.set(mix > 0.8 ? COLORS.GOLD : mix > 0.1 ? COLORS.EMERALD : '#021a11');
      colorArr[i * 3] = colorObj.r;
      colorArr[i * 3 + 1] = colorObj.g;
      colorArr[i * 3 + 2] = colorObj.b;
    }
    return [chaos, target, colorArr];
  }, []);

  useFrame((stateFrame, delta) => {
    if (!pointsRef.current) return;
    const posAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
    
    for (let i = 0; i < FOLIAGE_COUNT; i++) {
      const ix = i * 3;
      const iy = i * 3 + 1;
      const iz = i * 3 + 2;

      // Smooth Lerp between states
      const targetX = THREE.MathUtils.lerp(chaosPositions[ix], targetPositions[ix], transitionProgress);
      const targetY = THREE.MathUtils.lerp(chaosPositions[iy], targetPositions[iy], transitionProgress);
      const targetZ = THREE.MathUtils.lerp(chaosPositions[iz], targetPositions[iz], transitionProgress);

      posAttr.array[ix] += (targetX - posAttr.array[ix]) * 0.15;
      posAttr.array[iy] += (targetY - posAttr.array[iy]) * 0.15;
      posAttr.array[iz] += (targetZ - posAttr.array[iz]) * 0.15;
    }
    posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={FOLIAGE_COUNT}
          array={chaosPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={FOLIAGE_COUNT}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.08}
        vertexColors
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
};

export default Foliage;
