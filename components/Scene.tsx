
import React, { Suspense, useState, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera, Stars } from '@react-three/drei';
import { Bloom, EffectComposer, Noise, Vignette } from '@react-three/postprocessing';
import Foliage from './Foliage';
import Ornaments from './Ornaments';
import { TreeState, HandData } from '../types';
import * as THREE from 'three';

interface SceneProps {
  treeState: TreeState;
  handData: HandData;
}

const TreeContainer: React.FC<SceneProps> = ({ treeState, handData }) => {
  const [transitionProgress, setTransitionProgress] = useState(1);
  const targetProgress = treeState === TreeState.FORMED ? 1 : 0;
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    // Smoothly transition progress
    setTransitionProgress(prev => THREE.MathUtils.lerp(prev, targetProgress, 0.05));
    
    // Hand tracking rotation
    if (groupRef.current && handData.detected) {
      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, handData.position.x * 0.5, 0.1);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, handData.position.y * 0.2, 0.1);
    } else if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.2;
    }
  });

  return (
    <group ref={groupRef}>
      <Foliage state={treeState} transitionProgress={transitionProgress} />
      <Ornaments state={treeState} transitionProgress={transitionProgress} />
      {/* Golden tree topper */}
      <mesh position={[0, 10.5, 0]} scale={transitionProgress}>
        <octahedronGeometry args={[0.8]} />
        <meshStandardMaterial color="#FFD700" emissive="#D4AF37" emissiveIntensity={2} />
      </mesh>
    </group>
  );
};

const Scene: React.FC<SceneProps> = ({ treeState, handData }) => {
  return (
    <Canvas shadows dpr={[1, 2]}>
      <color attach="background" args={['#051a05']} />
      <PerspectiveCamera makeDefault position={[0, 4, 20]} fov={45} />
      <OrbitControls 
        enablePan={false} 
        enableZoom={true} 
        minDistance={10} 
        maxDistance={40} 
        autoRotate={false}
      />
      
      <Suspense fallback={null}>
        <Environment preset="lobby" />
        <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
        <ambientLight intensity={0.2} />
        <spotLight position={[10, 20, 10]} angle={0.15} penumbra={1} intensity={1} castShadow />
        
        <TreeContainer treeState={treeState} handData={handData} />

        {/* Fix: changed disableNormalPass to enableNormalPass={false} to satisfy TypeScript */}
        <EffectComposer enableNormalPass={false}>
          <Bloom 
            luminanceThreshold={0.8} 
            mipmapBlur 
            intensity={1.2} 
            radius={0.4}
          />
          <Noise opacity={0.02} />
          <Vignette eskil={false} offset={0.1} darkness={1.1} />
        </EffectComposer>
      </Suspense>
    </Canvas>
  );
};

export default Scene;
