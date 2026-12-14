import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'

export default function HeroScene() {
  const parallax = useRef<THREE.Group>(null)

  useFrame((state) => {
    if (!parallax.current) return
    const { x, y } = state.pointer
    parallax.current.rotation.y += (x * 0.18 - parallax.current.rotation.y) * 0.04
    parallax.current.rotation.x += (-y * 0.12 - parallax.current.rotation.x) * 0.04
  })

  return (
    <group ref={parallax}>
      {/* Central luminous sphere */}
      <Float speed={1.4} rotationIntensity={0.4} floatIntensity={0.8}>
        <mesh>
          <sphereGeometry args={[1.15, 64, 64]} />
          <meshStandardMaterial
            color="#D6B56D"
            metalness={0.95}
            roughness={0.22}
            emissive="#7a5c22"
            emissiveIntensity={0.55}
          />
        </mesh>
        <pointLight position={[0, 0, 0]} intensity={30} color="#E8D6A3" distance={12} />
      </Float>

      {/* Tilted orbital rings */}
      <Ring radius={2.1} tilt={[Math.PI / 2.4, 0.3, 0]} speed={0.25} />
      <Ring radius={2.6} tilt={[Math.PI / 1.9, -0.5, 0.4]} speed={-0.18} tube={0.012} />
      <Ring radius={3.1} tilt={[Math.PI / 2.15, 0.9, -0.3]} speed={0.12} tube={0.008} opacity={0.5} />

      {/* Orbiting satellites */}
      <Satellite radius={2.1} tilt={[Math.PI / 2.4, 0.3, 0]} speed={0.9} size={0.09} y={0.35} />
      <Satellite radius={2.1} tilt={[Math.PI / 2.4, 0.3, 0]} speed={0.9} phase={Math.PI} size={0.06} y={-0.5} color="#E8D6A3" />
      <Satellite radius={2.6} tilt={[Math.PI / 1.9, -0.5, 0.4]} speed={-0.65} size={0.12} y={0.2} />
      <Satellite radius={3.1} tilt={[Math.PI / 2.15, 0.9, -0.3]} speed={0.45} phase={1.2} size={0.07} y={-0.3} color="#BFA46A" />

      {/* Floating geometric shards */}
      <Float speed={1.8} floatIntensity={1.4}>
        <mesh position={[-3.4, 1.4, -1]} rotation={[0.6, 0.8, 0.2]}>
          <octahedronGeometry args={[0.22, 0]} />
          <meshStandardMaterial color="#D6B56D" metalness={0.9} roughness={0.25} emissive="#4a3a18" emissiveIntensity={0.4} />
        </mesh>
      </Float>
      <Float speed={1.2} floatIntensity={1.6}>
        <mesh position={[3.3, -1.5, -0.5]} rotation={[0.4, 1.2, 0.6]}>
          <tetrahedronGeometry args={[0.28, 0]} />
          <meshStandardMaterial color="#E8D6A3" metalness={0.85} roughness={0.3} emissive="#4a3a18" emissiveIntensity={0.35} />
        </mesh>
      </Float>
      <Float speed={2} floatIntensity={1.2}>
        <mesh position={[-2.8, -2, 0.8]} rotation={[1, 0.4, 0.9]}>
          <icosahedronGeometry args={[0.16, 0]} />
          <meshStandardMaterial color="#BFA46A" metalness={0.9} roughness={0.3} emissive="#3a2d12" emissiveIntensity={0.4} />
        </mesh>
      </Float>
      <Float speed={1.5} floatIntensity={1.8}>
        <mesh position={[2.9, 2.2, -1.2]} rotation={[0.2, 0.9, 0.3]}>
          <octahedronGeometry args={[0.14, 0]} />
          <meshStandardMaterial color="#F5F1E8" metalness={0.6} roughness={0.4} emissive="#554422" emissiveIntensity={0.3} />
        </mesh>
      </Float>

      {/* Particles */}
      <Sparkles count={90} scale={12} size={2.2} speed={0.25} color="#D6B56D" opacity={0.55} />
      <Sparkles count={40} scale={9} size={3.5} speed={0.15} color="#E8D6A3" opacity={0.3} />

      {/* Lighting */}
      <ambientLight intensity={0.15} />
      <directionalLight position={[5, 6, 6]} intensity={1.4} color="#fff5d6" />
      <directionalLight position={[-6, -3, -4]} intensity={0.5} color="#D6B56D" />
      <spotLight position={[0, 8, 4]} angle={0.5} penumbra={1} intensity={40} color="#E8D6A3" />
    </group>
  )
}

function Ring({ radius, tilt, speed, tube = 0.016, opacity = 1 }: { radius: number; tilt: number[]; speed: number; tube?: number; opacity?: number }) {
  const ref = useRef<THREE.Mesh>(null)
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.z += delta * speed
  })
  return (
    <mesh ref={ref} rotation={tilt as unknown as THREE.Euler}>
      <torusGeometry args={[radius, tube, 16, 128]} />
      <meshStandardMaterial
        color="#D6B56D"
        metalness={0.9}
        roughness={0.3}
        emissive="#5a4416"
        emissiveIntensity={0.3}
        transparent={opacity < 1}
        opacity={opacity}
      />
    </mesh>
  )
}

function Satellite({ radius, tilt, speed, size, y, phase = 0, color = '#D6B56D' }: { radius: number; tilt: number[]; speed: number; size: number; y: number; phase?: number; color?: string }) {
  const pivot = useRef<THREE.Group>(null)
  useFrame((state) => {
    if (!pivot.current) return
    const t = state.clock.elapsedTime * speed + phase
    pivot.current.position.set(Math.cos(t) * radius, y, Math.sin(t) * radius)
    pivot.current.rotation.y = -t
  })
  return (
    <group rotation={tilt as unknown as THREE.Euler}>
      <group ref={pivot}>
        <mesh>
          {size > 0.1 ? <octahedronGeometry args={[size, 0]} /> : <icosahedronGeometry args={[size * 1.6, 0]} />}
          <meshStandardMaterial color={color} metalness={0.95} roughness={0.2} emissive="#4a3a18" emissiveIntensity={0.5} />
        </mesh>
      </group>
    </group>
  )
}
