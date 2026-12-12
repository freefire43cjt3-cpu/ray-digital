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

/* Whole scene leans slightly with the mouse for parallax */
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
    const ry = mobile ? Math.sin(t * 0.35) * 0.2 : target.current.x * 0.4;
    const rx = mobile ? Math.cos(t * 0.3) * 0.08 : target.current.y * 0.25;
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, ry, 3, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, rx, 3, delta);
  });

  return <group ref={group}>{children}</group>;
}

/* A floating metallic shape with glowing edges */
function Gem({ position, scale, color, speed = 1, spin = 0.4, children }) {
  const ref = useRef();
  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * speed + position[0]) * 0.18;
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
          envMapIntensity={1}
        />
      </mesh>
      <mesh scale={1.015}>
        {children}
        <meshBasicMaterial color={color} wireframe transparent opacity={0.55} />
      </mesh>
    </group>
  );
}

/* Small glowing orb */
function Orb({ position, size, color, speed = 1 }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * speed + position[0] * 2) * 0.22;
    }
  });
  return (
    <mesh ref={ref} position={position}>
      <sphereGeometry args={[size, 20, 20]} />
      <meshBasicMaterial color={color} toneMapped={false} />
    </mesh>
  );
}

function Dust({ count }) {
  const ref = useRef();
  const { positions, colors } = useMemo(() => {
    const p = new Float32Array(count * 3);
    const c = new Float32Array(count * 3);
    const pal = [new THREE.Color(CYAN), new THREE.Color(BLUE), new THREE.Color(VIOLET)];
    for (let i = 0; i < count; i += 1) {
      const r = 2.4 + Math.random() * 2.4;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      p[i * 3] = r * Math.sin(ph) * Math.cos(th);
      p[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th);
      p[i * 3 + 2] = r * Math.cos(ph) - 1.5;
      const col = pal[i % 3];
      c[i * 3] = col.r;
      c[i * 3 + 1] = col.g;
      c[i * 3 + 2] = col.b;
    }
    return { positions: p, colors: c };
  }, [count]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.035;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        vertexColors
        size={0.04}
        sizeAttenuation
        transparent
        opacity={0.7}
        depthWrite={false}
      />
    </points>
  );
}

export default function AboutScene({ active = true }) {
  const mobile = useMemo(
    () => window.matchMedia("(max-width: 768px), (pointer: coarse)").matches,
    []
  );

  return (
    <Canvas
      frameloop={active ? "demand" : "never"}
      dpr={[1, mobile ? 1.15 : 1.4]}
      camera={{ position: [0, 0, mobile ? 10.5 : 9], fov: 40 }}
      gl={{ antialias: !mobile, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      {active && <FpsLimit fps={30} />}
      <Studio />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 5]} intensity={1} />
      <pointLight position={[4, 2.5, 3]} color={CYAN} intensity={28} />
      <pointLight position={[-4, -2.5, 2]} color={VIOLET} intensity={26} />

      <Rig mobile={mobile}>
        <Gem position={[-2.9, 2.0, -1.2]} scale={0.5} color={CYAN} speed={0.9} spin={0.35}>
          <icosahedronGeometry args={[1, 0]} />
        </Gem>
        <Gem position={[3.0, -1.8, -0.8]} scale={0.42} color={VIOLET} speed={1.1} spin={0.45}>
          <torusGeometry args={[1, 0.38, 14, 36]} />
        </Gem>
        <Gem position={[2.7, 2.2, -1.6]} scale={0.34} color={BLUE} speed={1.2} spin={0.5}>
          <octahedronGeometry args={[1, 0]} />
        </Gem>
        <Gem position={[-2.6, -2.2, -0.6]} scale={0.3} color={BLUE} speed={1} spin={0.4}>
          <tetrahedronGeometry args={[1, 0]} />
        </Gem>

        <Orb position={[-3.2, 0.3, -1.6]} size={0.12} color={CYAN} speed={1.3} />
        <Orb position={[3.3, 0.4, -1.2]} size={0.09} color={VIOLET} speed={1.1} />
        <Orb position={[0.4, -3.1, -1.4]} size={0.1} color={BLUE} speed={1.4} />

        <Dust count={mobile ? 45 : 100} />
      </Rig>
    </Canvas>
  );
}