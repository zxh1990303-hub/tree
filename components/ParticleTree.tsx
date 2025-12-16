import React, { useMemo, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { useFrame, ThreeEvent } from '@react-three/fiber';
import { TreeConfig } from '../types';

interface ParticleTreeProps {
  config: TreeConfig;
}

const ParticleTree: React.FC<ParticleTreeProps> = ({ config }) => {
  const pointsRef = useRef<THREE.Points>(null);
  const mouseRef = useRef(new THREE.Vector3(999, 999, 999)); // Initialize far away
  
  // Custom shader for glittering luxury effect + Interaction + Animation
  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColorInner: { value: new THREE.Color(config.colorInner) },
        uColorOuter: { value: new THREE.Color(config.colorOuter) },
        uSize: { value: config.particleSize * window.devicePixelRatio },
        uBlinkSpeed: { value: config.blinkSpeed },
        uMouse: { value: new THREE.Vector3(999, 999, 999) }, // World space mouse position
      },
      vertexShader: `
        uniform float uTime;
        uniform float uSize;
        uniform float uBlinkSpeed;
        uniform vec3 uMouse;
        
        attribute float aScale;
        attribute float aRandomness;
        attribute vec3 aColorMix; // 0 = inner, 1 = outer
        
        varying vec3 vColor;
        varying float vAlpha;
        varying float vInteractive; // Passed to fragment to control brightness
        
        uniform vec3 uColorInner;
        uniform vec3 uColorOuter;

        void main() {
          // --- 1. Animation: Elegant Flow ---
          // Create a gentle vertical floating motion based on randomness
          float floatOffset = sin(uTime * 0.8 + aRandomness * 10.0) * 0.15;
          vec3 animatedPos = position;
          animatedPos.y += floatOffset;

          // --- 2. Interaction: World Space Calculation ---
          // Convert local particle position to world space to compare with uMouse
          vec4 worldPosition = modelMatrix * vec4(animatedPos, 1.0);
          
          // Calculate distance to the mouse cursor in 3D space
          float dist = distance(worldPosition.xyz, uMouse);
          
          // Interaction radius (approx 3.0 units)
          // Smoothstep creates a soft transition edge
          float hoverIntensity = 1.0 - smoothstep(0.0, 3.0, dist);
          vInteractive = hoverIntensity;

          // --- 3. Color & Sizing ---
          vec3 finalColor = mix(uColorInner, uColorOuter, aColorMix.x);
          
          // Twinkle effect (Base)
          float twinkle = sin(uTime * uBlinkSpeed + aRandomness * 100.0) * 0.5 + 0.5;
          
          // Boost alpha and size on hover
          vAlpha = twinkle;
          vColor = finalColor;

          // Scale particle: Base scale + Hover boost
          float hoverScaleBoost = 1.0 + (hoverIntensity * 1.5); 
          gl_PointSize = uSize * aScale * hoverScaleBoost * (30.0 / -viewMatrix[3].z); // simplified perspective scale
          
          // Standard position output
          gl_Position = projectionMatrix * viewMatrix * worldPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;
        varying float vInteractive;

        void main() {
          // Circular particle shape with soft edge
          float r = distance(gl_PointCoord, vec2(0.5));
          if (r > 0.5) discard;
          
          // Make the core brighter (simulating a light source)
          float glow = 1.0 - (r * 2.0);
          glow = pow(glow, 1.5);

          // Interaction Color: Mix towards bright white/gold on hover
          vec3 hoverColor = vec3(1.0, 0.95, 0.8); // Champagne Gold/White
          vec3 displayColor = mix(vColor, hoverColor, vInteractive * 0.8);

          // Boost alpha on hover to make it "pop"
          float displayAlpha = vAlpha * (1.0 + vInteractive * 2.0);

          gl_FragColor = vec4(displayColor + vec3(0.3 * glow), displayAlpha * glow);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
  }, []);

  // Generate geometry data based on config
  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(config.particleCount * 3);
    const scales = new Float32Array(config.particleCount);
    const randomness = new Float32Array(config.particleCount);
    const colorMix = new Float32Array(config.particleCount);

    const { treeHeight, baseRadius, spiralTurns, randomness: randFactor } = config;

    for (let i = 0; i < config.particleCount; i++) {
      const t = i / config.particleCount;
      const angle = t * spiralTurns * Math.PI * 2;
      const currentRadius = (1 - t) * baseRadius;

      let x = Math.cos(angle) * currentRadius;
      let z = Math.sin(angle) * currentRadius;
      let y = t * treeHeight - (treeHeight / 2);

      x += (Math.random() - 0.5) * randFactor;
      z += (Math.random() - 0.5) * randFactor;
      y += (Math.random() - 0.5) * randFactor;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      scales[i] = Math.random() * 0.5 + 0.5;
      randomness[i] = Math.random();

      const dist = Math.sqrt(x*x + z*z);
      const normalizedDist = dist / (currentRadius + 0.001);
      colorMix[i] = Math.min(1.0, normalizedDist + (Math.random() * 0.2)); 
    }

    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aRandomness', new THREE.BufferAttribute(randomness, 1));
    geo.setAttribute('aColorMix', new THREE.BufferAttribute(colorMix, 1));

    return geo;
  }, [config]);

  // Update uniforms when config changes
  useEffect(() => {
    shaderMaterial.uniforms.uColorInner.value.set(config.colorInner);
    shaderMaterial.uniforms.uColorOuter.value.set(config.colorOuter);
    shaderMaterial.uniforms.uSize.value = config.particleSize * window.devicePixelRatio;
    shaderMaterial.uniforms.uBlinkSpeed.value = config.blinkSpeed;
  }, [config, shaderMaterial]);

  // Animation Loop
  useFrame((state) => {
    if (pointsRef.current) {
      // Rotate the whole tree slowly
      pointsRef.current.rotation.y += config.rotationSpeed * 0.01;
      
      // Update shader time for blinking and flow
      shaderMaterial.uniforms.uTime.value = state.clock.elapsedTime;

      // Smoothly interpolate mouse position for fluid interaction
      // We assume mouseRef is updated by the invisible mesh below
      shaderMaterial.uniforms.uMouse.value.lerp(mouseRef.current, 0.1);
    }
  });

  const handlePointerMove = (e: ThreeEvent<PointerEvent>) => {
    // e.point is the intersection point in world space
    mouseRef.current.copy(e.point);
  };

  const handlePointerLeave = () => {
    // Reset to far away when mouse leaves the tree area
    mouseRef.current.set(999, 999, 999);
  };

  return (
    <group>
      {/* Invisible Interaction Volume 
          This mesh acts as a raycast target to get 3D mouse coordinates 
          on the surface of the tree's general shape.
      */}
      <mesh 
        visible={false} 
        onPointerMove={handlePointerMove} 
        onPointerLeave={handlePointerLeave}
        rotation={[0, 0, 0]}
      >
        {/* A cylinder that roughly encompasses the conical tree for better hit detection */}
        <cylinderGeometry args={[0, config.baseRadius, config.treeHeight, 16]} />
      </mesh>

      {/* Main Particle Tree */}
      <points ref={pointsRef} geometry={geometry} material={shaderMaterial} />
      
      {/* The Star on Top */}
      <mesh position={[0, config.treeHeight / 2 + 0.5, 0]}>
        <octahedronGeometry args={[0.4, 0]} />
        <meshStandardMaterial 
          color="#ffffff" 
          emissive="#ffffff" 
          emissiveIntensity={2} 
          toneMapped={false}
        />
        <pointLight intensity={2} distance={5} color={config.colorInner} />
      </mesh>
    </group>
  );
};

export default ParticleTree;