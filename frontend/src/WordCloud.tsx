import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text, OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { WordWeight } from './api';

interface WordCloudProps {
  words: WordWeight[];
}

function Word({ word, weight, position, index }: { 
  word: string; 
  weight: number; 
  position: [number, number, number];
  index: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const floatOffset = Math.random() * Math.PI * 2;
  
  useFrame((state) => {
    if (meshRef.current) {
      // Make text face camera (billboarding)
      meshRef.current.lookAt(state.camera.position);
      
      // Hypnotic bouncing animation
      const time = state.clock.elapsedTime;
      const bounce = Math.sin(time * 0.6 + floatOffset) * 0.5;
      const sway = Math.cos(time * 0.4 + floatOffset * 0.5) * 0.3;
      
      meshRef.current.position.x = position[0] + sway;
      meshRef.current.position.y = position[1] + bounce;
      meshRef.current.position.z = position[2] + Math.sin(time * 0.3 + floatOffset * 1.5) * 0.4;
      
      // Hypnotic scale pulse
      const scale = 1 + Math.sin(time * 0.5 + index * 0.1) * 0.1;
      meshRef.current.scale.set(scale, scale, scale);
    }
  });

  const fontSize = 0.4 + weight * 1.8;
  
  // Pastel color palette
  const pastelColors = [
    new THREE.Color('#FFB5E8'), // pastel pink
    new THREE.Color('#B5DEFF'), // pastel blue
    new THREE.Color('#D5AAFF'), // pastel purple
    new THREE.Color('#85E3FF'), // pastel cyan
    new THREE.Color('#FFFFB5'), // pastel yellow
    new THREE.Color('#FFD4B5'), // pastel peach
    new THREE.Color('#BFFCC6'), // pastel mint
    new THREE.Color('#FFC9DE'), // pastel rose
  ];
  
  const color = pastelColors[index % pastelColors.length];

  return (
    <Text
      ref={meshRef}
      position={position}
      fontSize={fontSize}
      color={color}
      anchorX="center"
      anchorY="middle"
      outlineWidth={0.02}
      outlineColor="#ffffff"
    >
      {word}
    </Text>
  );
}

function WordCloudScene({ words }: WordCloudProps) {
  const positions: [number, number, number][] = useMemo(() => {
    return words.map((_, i) => {
      const phi = Math.acos(-1 + (2 * i) / words.length);
      const theta = Math.sqrt(words.length * Math.PI) * phi;
      const radius = 10;
      
      return [
        radius * Math.cos(theta) * Math.sin(phi),
        radius * Math.sin(theta) * Math.sin(phi),
        radius * Math.cos(phi),
      ];
    });
  }, [words]);

  return (
    <>
      <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
      <ambientLight intensity={0.8} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#B5DEFF" />
      {words.map((wordData, i) => (
        <Word
          key={wordData.word}
          word={wordData.word}
          weight={wordData.weight}
          position={positions[i]}
          index={i}
        />
      ))}
      <OrbitControls enableZoom={true} enablePan={true} autoRotate autoRotateSpeed={0.5} />
    </>
  );
}

export default function WordCloud({ words }: WordCloudProps) {
  return (
    <div style={{ width: '100%', height: '70vh', borderRadius: '24px', overflow: 'hidden' }}>
      <Canvas camera={{ position: [0, 0, 20], fov: 75 }}>
        <WordCloudScene words={words} />
      </Canvas>
    </div>
  );
}