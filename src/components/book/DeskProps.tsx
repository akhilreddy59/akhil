'use client';

import React from 'react';

/**
 * Minimalist desk prop: matte-black & brushed-brass stylus/fountain pen
 * resting diagonally on the desk to the right of the book.
 */
export const DeskProps: React.FC = () => {
  return (
    <group position={[4.3, -0.175, 0.6]} rotation={[0, -0.34, 0]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.052, 0.044, 1.95, 24]} />
        <meshStandardMaterial
          color="#161616"
          roughness={0.34}
          metalness={0.22}
        />
      </mesh>

      <mesh position={[0, 0, -0.18]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 0.07, 24]} />
        <meshStandardMaterial
          color="#C5A059"
          roughness={0.28}
          metalness={0.86}
        />
      </mesh>

      <mesh position={[0, 0, -0.96]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.046, 0.036, 0.09, 24]} />
        <meshStandardMaterial
          color="#C5A059"
          roughness={0.28}
          metalness={0.86}
        />
      </mesh>

      <mesh position={[0.055, 0.012, -0.52]} castShadow>
        <boxGeometry args={[0.014, 0.024, 0.68]} />
        <meshStandardMaterial
          color="#C5A059"
          roughness={0.26}
          metalness={0.88}
        />
      </mesh>

      <mesh position={[0, 0, 1.12]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.044, 0.018, 0.3, 20]} />
        <meshStandardMaterial
          color="#1A1A1A"
          roughness={0.4}
          metalness={0.25}
        />
      </mesh>
      <mesh position={[0, 0, 1.35]} rotation={[Math.PI / 2, 0, 0]} castShadow>
        <coneGeometry args={[0.018, 0.18, 16]} />
        <meshStandardMaterial
          color="#D1AE6A"
          roughness={0.22}
          metalness={0.92}
        />
      </mesh>
    </group>
  );
};
