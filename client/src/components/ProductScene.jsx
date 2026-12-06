
import { useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import {
  Float,
  RoundedBox,
  ContactShadows,
  Environment
} from '@react-three/drei';
import gsap from 'gsap';

function ShoppingBag() {
  const bagRef = useRef();

  // GSAP entrance animation
  useEffect(() => {
    if (!bagRef.current) return;

    const animation = gsap.fromTo(
      bagRef.current.scale,
      {
        x: 0.7,
        y: 0.7,
        z: 0.7
      },
      {
        x: 1,
        y: 1,
        z: 1,
        duration: 1.3,
        ease: 'back.out(1.5)'
      }
    );

    return () => animation.kill();
  }, []);

  // Mouse-controlled 3D rotation
  useFrame(({ pointer }, delta) => {
    if (!bagRef.current) return;

    const smoothness = 1 - Math.exp(-4 * delta);

    const targetRotationY = -0.3 + pointer.x * 0.45;
    const targetRotationX = -pointer.y * 0.25;

    bagRef.current.rotation.y +=
      (targetRotationY - bagRef.current.rotation.y) * smoothness;

    bagRef.current.rotation.x +=
      (targetRotationX - bagRef.current.rotation.x) * smoothness;
  });

  return (
    <Float
      speed={1.5}
      rotationIntensity={0.12}
      floatIntensity={0.35}
    >
      <group ref={bagRef} rotation={[0, -0.3, 0]}>

        {/* Main shopping bag */}
        <RoundedBox
          args={[1.8, 1.8, 0.55]}
          radius={0.12}
          smoothness={4}
          position={[0, -0.2, 0]}
          castShadow
        >
          <meshStandardMaterial
            color="#D9C6A3"
            roughness={0.35}
            metalness={0.12}
          />
        </RoundedBox>

        {/* Bag handle */}
        <mesh position={[0, 0.72, 0]}>
          <torusGeometry args={[0.48, 0.055, 16, 64]} />
          <meshStandardMaterial
            color="#C6A46C"
            metalness={0.8}
            roughness={0.25}
          />
        </mesh>

        {/* Front logo decoration */}
        <mesh position={[0, -0.15, 0.285]}>
          <circleGeometry args={[0.13, 48]} />
          <meshStandardMaterial
            color="#C6A46C"
            metalness={0.7}
            roughness={0.3}
          />
        </mesh>

      </group>
    </Float>
  );
}

function ProductScene() {
  return (
    <div className="product-scene">
      <Canvas
        shadows
        camera={{ position: [0, 0, 5], fov: 45 }}
        dpr={[1, 2]}
      >
        {/* Soft lighting */}
        <ambientLight intensity={1.2} />

        <directionalLight
          position={[3, 4, 5]}
          intensity={2}
          castShadow
        />

        <pointLight
          position={[-3, 2, 2]}
          intensity={1}
          color="#D8B77A"
        />

        {/* 3D shopping bag */}
        <ShoppingBag />

        {/* Ground shadow */}
        <ContactShadows
          position={[0, -1.25, 0]}
          opacity={0.35}
          scale={4}
          blur={2}
        />

        <Environment preset="studio" />
      </Canvas>
    </div>
  );
}

export default ProductScene;
