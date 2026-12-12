import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import FpsLimit from "./FpsLimit";

/* Palette sampled from the RAY DIGITAL logo */
const CYAN = "#1ac1fd";
const BLUE = "#1b5efc";
const VIOLET = "#9639fc";

/* Built-in studio lighting for realistic reflections (no downloads) */
function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    scene.environment = target.texture;
    /* free the temporary helpers right away; only the lighting texture is kept */
    if (room.dispose) room.dispose();
    pmrem.dispose();
    return () => {
      scene.environment = null;
      target.dispose();
    };
  }, [gl, scene]);
  return null;
}

/* Scene leans slightly with the mouse for depth */
function Rig({ mobile, children }) {
  const group = useRef();
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (mobile) return undefined;
    const onMove = (e) => {
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mobile]);

  useFrame((state, delta) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    const ry = mobile ? Math.sin(t * 0.3) * 0.15 : target.current.x * 0.3;
    const rx = mobile ? Math.cos(t * 0.25) * 0.06 : target.current.y * 0.18;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, ry, 3, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, rx, 3, delta);
  });

  return <group ref={group}>{children}</group>;
}

/* Floating metallic shape with glowing edges */
function Gem({ position, scale, color, speed = 1, spin = 0.4, children }) {
  const ref = useRef();
  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * speed + position[0]) * 0.2;
    ref.current.rotation.x += delta * spin;
    ref.current.rotation.y += delta * spin * 1.3;
  });
  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh>
        {children}
        <meshStandardMaterial
          color="#0d1024"
          metalness={0.9}
          roughness={0.2}
          emissive={color}
          emissiveIntensity={0.12}
          flatShading
        />
      </mesh>
      <mesh scale={1.015}>
        {children}
        <meshBasicMaterial color={color} wireframe transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

function Orb({ position, size, color, speed = 1 }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * speed + position[0] * 2) * 0.25;
    }
  });
  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[size, 20, 20]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
}

function Dust({ count, width, height }) {
  const ref = useRef();
  const { positions, colors } = useMemo(() => {
    const p = new Float32Array(count * 3);
    const c = new Float32Array(count * 3);
    const pal = [new THREE.Color(CYAN), new THREE.Color(BLUE), new THREE.Color(VIOLET)];
    for (let i = 0; i < count; i += 1) {
      p[i * 3] = (Math.random() - 0.5) * width * 1.1;
      p[i * 3 + 1] = (Math.random() - 0.5) * height * 1.1;
      p[i * 3 + 2] = -Math.random() * 4;
      const col = pal[i % 3];
      c[i * 3] = col.r;
      c[i * 3 + 1] = col.g;
      c[i * 3 + 2] = col.b;
    }
    return { positions: p, colors: c };
  }, [count, width, height]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.02;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        vertexColors
        size={0.045}
        sizeAttenuation
        transparent
        opacity={0.7}
        depthWrite={false}
      />
    </points>
  );
}

/* Objects are placed relative to the canvas size, so they hug the edges
   on any screen and never need manual tuning */
function Objects({ mobile }) {
  const { viewport } = useThree();
  const hw = viewport.width / 2;
  const hh = viewport.height / 2;
  const s = Math.min(1, hw / 3.5);

  return (
    <Rig mobile={mobile}>
      <Gem position={[-hw * 0.88, hh * 0.62, -1.5]} scale={0.5 * s + 0.12} color={CYAN} speed={0.9} spin={0.35}>
        <icosahedronGeometry args={[1, 0]} />
      </Gem>
      <Gem position={[hw * 0.9, hh * 0.28, -1.2]} scale={0.42 * s + 0.1} color={VIOLET} speed={1.1} spin={0.45}>
        <torusGeometry args={[1, 0.38, 14, 36]} />
      </Gem>
      <Gem position={[-hw * 0.9, -hh * 0.3, -1]} scale={0.34 * s + 0.08} color={BLUE} speed={1.2} spin={0.5}>
        <octahedronGeometry args={[1, 0]} />
      </Gem>
      <Gem position={[hw * 0.86, -hh * 0.7, -1.4]} scale={0.3 * s + 0.08} color={CYAN} speed={1} spin={0.4}>
        <tetrahedronGeometry args={[1, 0]} />
      </Gem>

      <Orb position={[-hw * 0.7, hh * 0.1, -2]} size={0.1} color={CYAN} speed={1.3} />
      <Orb position={[hw * 0.72, hh * 0.78, -2]} size={0.09} color={VIOLET} speed={1.1} />
      <Orb position={[hw * 0.1, -hh * 0.86, -2]} size={0.1} color={BLUE} speed={1.4} />

      <Dust count={mobile ? 50 : 110} width={viewport.width} height={viewport.height} />
    </Rig>
  );
}

export default function ServicesScene({ active = true }) {
  const mobile = useMemo(
    () => window.matchMedia("(max-width: 768px), (pointer: coarse)").matches,
    []
  );

  return (
    <Canvas
      frameloop={active ? "demand" : "never"}
      dpr={mobile ? 1 : [1, 1.25]}
      camera={{ position: [0, 0, 10], fov: 40 }}
      gl={{ antialias: !mobile, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      {active && <FpsLimit fps={30} />}
      <Studio />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 5]} intensity={1} />
      <pointLight position={[5, 3, 3]} color={CYAN} intensity={28} />
      <pointLight position={[-5, -3, 2]} color={VIOLET} intensity={26} />
      <Objects mobile={mobile} />
    </Canvas>
  );
}