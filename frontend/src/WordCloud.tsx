import { useRef, useMemo, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Text, OrbitControls, Stars } from '@react-three/drei';
import * as THREE from 'three';
import type { WordWeight } from './api';

interface WordCloudProps {
  words: WordWeight[];
  articleUrl: string;
}

function Word({ word, weight, position, index, articleUrl }: { 
  word: string; 
  weight: number; 
  position: [number, number, number];
  index: number;
  articleUrl: string;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const floatOffset = Math.random() * Math.PI * 2;

  useFrame((state) => {
    if (!meshRef.current) return;

    // Look at camera (billboarding)
    meshRef.current.lookAt(state.camera.position);

    const time = state.clock.elapsedTime;
    const bounce = Math.sin(time * 0.6 + floatOffset) * 0.3;
    const sway = Math.cos(time * 0.4 + floatOffset * 0.5) * 0.2;

    meshRef.current.position.x = position[0] + sway;
    meshRef.current.position.y = position[1] + bounce;
    meshRef.current.position.z = position[2] + Math.sin(time * 0.3 + floatOffset * 1.5) * 0.3;

    // Jelly-like scale pulse
    const scale = 0.9 + Math.sin(time * 0.5 + index * 0.2) * 0.15;
    meshRef.current.scale.set(
      hovered ? scale * 1.2 : scale,
      hovered ? scale * 1.2 : scale,
      hovered ? scale * 1.2 : scale
    );
  });

  // Slightly larger font for better readability
  const fontSize = 0.45 + weight * 0.5;

  // Bright candy-like colors
  const candyColors = [
    '#FF3F8E', // hot pink
    '#FFAA00', // bright orange
    '#FF5E5B', // red
    '#6A4C93', // purple
    '#3DDC97', // mint
    '#FFD6E0', // soft pink
    '#00CFFF', // cyan
    '#F4D35E', // yellow
  ];
  const color = new THREE.Color(candyColors[Math.floor(Math.random() * candyColors.length)]);

  const handleClick = () => {
    if (articleUrl) window.open(articleUrl, '_blank');
  };

  return (
    <Text
      ref={meshRef}
      position={position}
      fontSize={fontSize}
      color={color}
      anchorX="center"
      anchorY="middle"
      outlineWidth={hovered ? 0.05 : 0.02}
      outlineColor="#ffffff"
      onPointerOver={(e) => { e.stopPropagation(); setHovered(true); }}
      onPointerOut={(e) => { e.stopPropagation(); setHovered(false); }}
      onClick={(e) => { e.stopPropagation(); handleClick(); }}
      material-toneMapped={false}
    >
      {word}
    </Text>
  );
}

function WordCloudScene({ words, articleUrl }: WordCloudProps) {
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
      <Stars 
        radius={100} 
        depth={50} 
        count={3000} 
        factor={5} 
        saturation={0.7} 
        fade 
        speed={1.5} 
      />
      <ambientLight intensity={0.8} />
      <pointLight position={[10, 10, 10]} intensity={1} />
      <pointLight position={[-10, -10, -10]} intensity={0.5} color="#FFAA00" />
      {words.map((wordData, i) => (
        <Word
          key={wordData.word}
          word={wordData.word}
          weight={wordData.weight}
          position={positions[i]}
          index={i}
          articleUrl={articleUrl}
        />
      ))}
      <OrbitControls enableZoom enablePan autoRotate autoRotateSpeed={0.5} />
    </>
  );
}

export default function WordCloud({ words, articleUrl }: WordCloudProps) {
  return (
    <div style={{ width: '100%', height: '70vh', borderRadius: '24px', overflow: 'hidden' }}>
      <Canvas camera={{ position: [0, 0, 20], fov: 75 }}>
        <WordCloudScene words={words.slice(0,35)} articleUrl={articleUrl} />
      </Canvas>
    </div>
  );
}
