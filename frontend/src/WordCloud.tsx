import { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { WordWeight } from './api';

interface WordCloudProps {
  words: WordWeight[];
}

function Word({ word, weight, position }: { word: string; weight: number; position: [number, number, number] }) {
  const meshRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.3) * 0.1;
    }
  });

  const fontSize = 0.3 + weight * 1.5;
  const hue = (Math.random() * 0.8) + (weight * 0.2);
  const color = new THREE.Color().setHSL(hue, 0.85, 0.65);

  return (
    <Text
      ref={meshRef}
      position={position}
      fontSize={fontSize}
      color={color}
      anchorX="center"
      anchorY="middle"
    >
      {word}
    </Text>
  );
}

function WordCloudScene({ words }: WordCloudProps) {
  const positions: [number, number, number][] = words.map((_, i) => {
    const phi = Math.acos(-1 + (2 * i) / words.length);
    const theta = Math.sqrt(words.length * Math.PI) * phi;
    const radius = 8;
    
    return [
      radius * Math.cos(theta) * Math.sin(phi),
      radius * Math.sin(theta) * Math.sin(phi),
      radius * Math.cos(phi),
    ];
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <pointLight position={[10, 10, 10]} />
      {words.map((wordData, i) => (
        <Word
          key={wordData.word}
          word={wordData.word}
          weight={wordData.weight}
          position={positions[i]}
        />
      ))}
      <OrbitControls enableZoom={true} enablePan={true} />
    </>
  );
}

export default function WordCloud({ words }: WordCloudProps) {
  return (
    <div style={{ width: '100%', height: '600px' }}>
      <Canvas camera={{ position: [0, 0, 15], fov: 75 }}>
        <WordCloudScene words={words} />
      </Canvas>
    </div>
  );
}