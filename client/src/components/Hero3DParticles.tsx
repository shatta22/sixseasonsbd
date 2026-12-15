import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function makeDotTexture(): THREE.Texture {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255,244,214,1)');
    grad.addColorStop(0.35, 'rgba(230,196,123,0.7)');
    grad.addColorStop(1, 'rgba(230,196,123,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
  }
  return new THREE.CanvasTexture(canvas);
}

/** Slow drifting gold bokeh field; group lerps toward the pointer. */
function GoldField({ count }: { count: number }) {
  const groupRef = useRef<THREE.Group>(null);
  const texture = useMemo(makeDotTexture, []);

  const { positions, colors } = useMemo(() => {
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const gold = new THREE.Color('#E6C47B');
    const ivory = new THREE.Color('#FFF3D6');
    const tmp = new THREE.Color();
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 26;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 13;
      positions[i * 3 + 2] = -Math.random() * 9 + 1;
      tmp.copy(Math.random() > 0.35 ? gold : ivory);
      const dim = 0.35 + Math.random() * 0.65;
      colors[i * 3] = tmp.r * dim;
      colors[i * 3 + 1] = tmp.g * dim;
      colors[i * 3 + 2] = tmp.b * dim;
    }
    return { positions, colors };
  }, [count]);

  useFrame((state, delta) => {
    const group = groupRef.current;
    if (!group) return;
    group.rotation.y += delta * 0.015;
    const targetX = state.pointer.x * 0.9;
    const targetY = state.pointer.y * 0.55;
    group.position.x = THREE.MathUtils.damp(group.position.x, targetX, 1.6, delta);
    group.position.y = THREE.MathUtils.damp(group.position.y, targetY, 1.6, delta);
  });

  return (
    <group ref={groupRef}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
          <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        </bufferGeometry>
        <pointsMaterial
          size={0.14}
          map={texture}
          vertexColors
          transparent
          opacity={0.85}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          sizeAttenuation
        />
      </points>
    </group>
  );
}

/**
 * Three.js hero particle field (React Three Fiber).
 * Mounted ONLY on perf-capable desktops (dynamic import in HomePage),
 * DPR capped, and paused via frameloop when the hero scrolls away.
 */
export default function Hero3DParticles({ className = '' }: { className?: string }) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => setActive(entries[0]?.isIntersecting ?? true),
      { threshold: 0.02 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrapRef} className={`absolute inset-0 ${className}`} aria-hidden="true">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={active ? 'always' : 'never'}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
        camera={{ position: [0, 0, 11], fov: 52 }}
        style={{ pointerEvents: 'none' }}
      >
        <GoldField count={240} />
      </Canvas>
    </div>
  );
}
