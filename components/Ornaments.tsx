
import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { TreeState, InstanceData } from '../types';
import { ORNAMENT_COUNT, COLORS } from '../constants';
import { getRandomInSphere, getRandomOnTree } from '../utils/math';

interface OrnamentsProps {
  state: TreeState;
  transitionProgress: number;
}

const Ornaments: React.FC<OrnamentsProps> = ({ state, transitionProgress }) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const tempObject = new THREE.Object3D();
  const tempColor = new THREE.Color();

  const ornamentData = useMemo(() => {
    const data: InstanceData[] = [];
    for (let i = 0; i < ORNAMENT_COUNT; i++) {
      const type = Math.random() > 0.7 ? 'gift' : Math.random() > 0.4 ? 'ball' : 'light';
      const mass = type === 'gift' ? 3.0 : type === 'ball' ? 1.0 : 0.2;
      const cp = getRandomInSphere(12);
      const tp = getRandomOnTree();
      
      const palette = [COLORS.GOLD, COLORS.GOLD_BRIGHT, COLORS.RED_LUXURY, COLORS.WHITE_GLOW];
      const color = palette[Math.floor(Math.random() * palette.length)];

      data.push({ chaosPos: cp, targetPos: tp, color, type, mass });
    }
    return data;
  }, []);

  const currentPositions = useMemo(() => ornamentData.map(d => [...d.chaosPos]), [ornamentData]);

  useFrame((stateFrame, delta) => {
    if (!meshRef.current) return;

    ornamentData.forEach((data, i) => {
      const lerpFactor = 0.05 / data.mass; // Heavy objects move slower
      
      const targetX = THREE.MathUtils.lerp(data.chaosPos[0], data.targetPos[0], transitionProgress);
      const targetY = THREE.MathUtils.lerp(data.chaosPos[1], data.targetPos[1], transitionProgress);
      const targetZ = THREE.MathUtils.lerp(data.chaosPos[2], data.targetPos[2], transitionProgress);

      currentPositions[i][0] += (targetX - currentPositions[i][0]) * lerpFactor;
      currentPositions[i][1] += (targetY - currentPositions[i][1]) * lerpFactor;
      currentPositions[i][2] += (targetZ - currentPositions[i][2]) * lerpFactor;

      tempObject.position.set(currentPositions[i][0], currentPositions[i][1], currentPositions[i][2]);
      
      const scale = data.type === 'gift' ? 0.3 : data.type === 'ball' ? 0.2 : 0.1;
      tempObject.scale.setScalar(scale);
      
      // Floating effect
      if (state === TreeState.CHAOS) {
        tempObject.rotation.x += delta * (0.5 / data.mass);
        tempObject.rotation.y += delta * (0.3 / data.mass);
      } else {
        tempObject.rotation.set(0, 0, 0);
      }

      tempObject.updateMatrix();
      meshRef.current!.setMatrixAt(i, tempObject.matrix);
      
      tempColor.set(data.color);
      meshRef.current!.setColorAt(i, tempColor);
    });

    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, ORNAMENT_COUNT]}>
      <sphereGeometry args={[1, 16, 16]} />
      <meshStandardMaterial metalness={0.9} roughness={0.1} />
    </instancedMesh>
  );
};

export default Ornaments;
