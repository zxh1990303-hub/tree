import React, { useRef } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import { EffectComposer, Bloom, Vignette, Noise } from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import ParticleTree from './ParticleTree';
import { TreeConfig, EffectConfig } from '../types';

interface SceneProps {
  treeConfig: TreeConfig;
  effectConfig: EffectConfig;
}

const Scene: React.FC<SceneProps> = ({ treeConfig, effectConfig }) => {
  return (
    <Canvas 
      dpr={[1, 2]} 
      gl={{ 
        antialias: false, 
        toneMapping: 1, // ACESFilmic
        toneMappingExposure: 1.2
      }}
    >
      <PerspectiveCamera makeDefault position={[0, 2, 18]} fov={50} />
      
      <color attach="background" args={['#020205']} />
      
      {/* Fog to hide the floor boundary and add depth */}
      <fog attach="fog" args={['#020205', 10, 35]} />

      <ambientLight intensity={0.2} />
      
      <ParticleTree config={treeConfig} />

      {/* Floor Reflection Placeholder (Optional, simple grid for context) */}
      <gridHelper 
        args={[50, 50, 0x222222, 0x050505]} 
        position={[0, -treeConfig.treeHeight/2 - 1, 0]} 
      />

      {/* Post Processing for the "Cinematic" Look */}
      <EffectComposer enableNormalPass={false}>
        <Bloom 
          luminanceThreshold={effectConfig.bloomThreshold}
          luminanceSmoothing={0.9} 
          height={300} 
          intensity={effectConfig.bloomIntensity} 
        />
        <Noise opacity={0.02} />
        <Vignette eskil={false} offset={0.1} darkness={1.1} />
      </EffectComposer>

      <OrbitControls 
        enablePan={false} 
        autoRotate={false} 
        minPolarAngle={Math.PI / 4} 
        maxPolarAngle={Math.PI / 1.8}
        minDistance={8}
        maxDistance={30}
      />
    </Canvas>
  );
};

export default Scene;