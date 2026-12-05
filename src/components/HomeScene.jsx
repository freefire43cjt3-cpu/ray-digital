import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import rayLogo from "../assets/ray-log.png";
/* Palette sampled from the RAY DIGITAL logo */
const CYAN = "#1ac1fd";
const BLUE = "#1b5efc";
const VIOLET = "#9639fc";
const WHITE = "#f6f6fc";
const BODY = "#0b0d1a";

/* Built-in studio lighting for realistic reflections (no downloads) */
function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

/* Tilts the whole scene toward the mouse (slow auto-sway on touch) */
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
    const ty = -0.3 + (mobile ? Math.sin(t * 0.4) * 0.22 : target.current.x * 0.5);
    const tx = 0.07 + (mobile ? Math.cos(t * 0.3) * 0.08 : target.current.y * 0.3);
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, ty, 3, delta);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, tx, 3, delta);
  });

  return <group ref={group}>{children}</group>;
}

/* Rounded-rectangle geometry */
function useRoundedGeo(w, h, r, depth, bevel) {
  return useMemo(() => {
    const x = -w / 2;
    const y = -h / 2;
    const s = new THREE.Shape();
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r);
    s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h);
    s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    const g = new THREE.ExtrudeGeometry(s, {
      depth,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 2,
      curveSegments: 8,
    });
    g.translate(0, 0, -depth / 2);
    return g;
  }, [w, h, r, depth, bevel]);
}

function Edges({ geometry, color, opacity = 0.7 }) {
  const edges = useMemo(() => new THREE.EdgesGeometry(geometry, 25), [geometry]);
  return (
    <lineSegments geometry={edges}>
      <lineBasicMaterial color={color} transparent opacity={opacity} />
    </lineSegments>
  );
}

function Panel({ w, h, r = 0.1, depth = 0.03, bevel = 0.008, position = [0, 0, 0], edge, ...mat }) {
  const geo = useRoundedGeo(w, h, r, depth, bevel);
  return (
    <mesh geometry={geo} position={position}>
      <meshStandardMaterial {...mat} />
      {edge && <Edges geometry={geo} color={edge} />}
    </mesh>
  );
}

/* Your real R mark, floating on the browser's image block */
function Mark({ size, position }) {
  const tex = useLoader(THREE.TextureLoader, rayLogo);
  useMemo(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
  }, [tex]);
  const ratio = tex.image ? tex.image.width / tex.image.height : 1.2;
  return (
    <mesh position={position}>
      <planeGeometry args={[size * ratio, size]} />
      <meshBasicMaterial map={tex} transparent toneMapped={false} />
    </mesh>
  );
}

function BrowserWindow() {
  const bodyGeo = useRoundedGeo(3.4, 2.5, 0.16, 0.14, 0.02);
  const z = 0.1;
  return (
    <group>
      {/* Window body */}
      <mesh geometry={bodyGeo}>
        <meshStandardMaterial color={BODY} metalness={0.6} roughness={0.28} envMapIntensity={0.7} />
        <Edges geometry={bodyGeo} color={BLUE} opacity={0.65} />
      </mesh>

      {/* Title bar */}
      <Panel w={3.2} h={0.3} r={0.1} position={[0, 1.02, z]} color="#14172a" metalness={0.3} roughness={0.5} />
      {[CYAN, BLUE, VIOLET].map((c, i) => (
        <mesh key={c} position={[-1.4 + i * 0.14, 1.02, z + 0.03]}>
          <sphereGeometry args={[0.04, 12, 12]} />
          <meshBasicMaterial color={c} toneMapped={false} />
        </mesh>
      ))}
      <Panel w={1.3} h={0.15} r={0.075} position={[0.25, 1.02, z + 0.02]} color="#262a45" metalness={0.2} roughness={0.6} />

      {/* Headline and copy blocks */}
      <Panel w={1.7} h={0.17} r={0.08} position={[-0.7, 0.58, z]} color={WHITE} metalness={0.1} roughness={0.5} />
      <Panel w={1.2} h={0.17} r={0.08} position={[-0.95, 0.34, z]} color={BLUE} emissive={BLUE} emissiveIntensity={0.5} metalness={0.2} roughness={0.4} />
      <Panel w={1.55} h={0.06} r={0.03} position={[-0.78, 0.1, z]} color="#3a3f63" roughness={0.7} />
      <Panel w={1.25} h={0.06} r={0.03} position={[-0.93, -0.02, z]} color="#3a3f63" roughness={0.7} />
      <Panel w={0.72} h={0.2} r={0.1} position={[-1.2, -0.27, z]} color={VIOLET} emissive={VIOLET} emissiveIntensity={0.55} metalness={0.2} roughness={0.4} />

      {/* Image block with the real logo mark */}
      <Panel w={1.05} h={1.05} r={0.14} position={[1.05, 0.3, z]} color="#12142a" metalness={0.4} roughness={0.35} edge={VIOLET} />
      <Mark size={0.62} position={[1.05, 0.3, z + 0.06]} />

      {/* Cards */}
      {[-1.1, 0, 1.1].map((x, i) => (
        <Panel
          key={x}
          w={0.98}
          h={0.5}
          r={0.1}
          position={[x, -0.85, z]}
          color="#12152b"
          metalness={0.35}
          roughness={0.4}
          edge={i === 1 ? CYAN : BLUE}
        />
      ))}
    </group>
  );
}

/* Glass layers behind the window for depth */
function Layer({ offset, z, color }) {
  const geo = useRoundedGeo(3.4, 2.5, 0.16, 0.04, 0.01);
  return (
    <mesh geometry={geo} position={[offset[0], offset[1], z]}>
      <meshStandardMaterial color={color} transparent opacity={0.1} metalness={0.5} roughness={0.2} />
      <Edges geometry={geo} color={color} opacity={0.55} />
    </mesh>
  );
}

/* Orbit ring with a small satellite (echoes the orbit in the logo) */
function Orbit({ radius, tilt, speed, color, size = 0.07 }) {
  const pivot = useRef();
  useFrame((_, delta) => {
    if (pivot.current) pivot.current.rotation.z += delta * speed;
  });
  return (
    <group rotation={tilt}>
      <mesh>
        <torusGeometry args={[radius, 0.01, 8, 160]} />
        <meshBasicMaterial color={color} transparent opacity={0.5} />
      </mesh>
      <group ref={pivot}>
        <mesh position={[radius, 0, 0]}>
          <sphereGeometry args={[size, 16, 16]} />
          <meshBasicMaterial color={CYAN} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* Four-point sparkle, like the star in the logo */
function Sparkle({ position, size = 0.4 }) {
  const ref = useRef();
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    for (let k = 0; k < 8; k += 1) {
      const a = (k * Math.PI) / 4 + Math.PI / 2;
      const rad = k % 2 === 0 ? 1 : 0.2;
      const x = Math.cos(a) * rad;
      const y = Math.sin(a) * rad;
      if (k === 0) s.moveTo(x, y);
      else s.lineTo(x, y);
    }
    s.closePath();
    return new THREE.ShapeGeometry(s);
  }, []);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const p = 1 + Math.sin(clock.elapsedTime * 2) * 0.12;
    ref.current.scale.setScalar(size * p);
    ref.current.rotation.z = Math.sin(clock.elapsedTime * 0.6) * 0.2;
  });
  return (
    <mesh ref={ref} geometry={geo} position={position}>
      <meshBasicMaterial color={CYAN} toneMapped={false} side={THREE.DoubleSide} />
    </mesh>
  );
}

/* Floating shape */
function Drift({ position, speed = 1, spin = 0.5, children }) {
  const ref = useRef();
  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    ref.current.position.y = position[1] + Math.sin(clock.elapsedTime * speed + position[0]) * 0.16;
    ref.current.rotation.x += delta * spin;
    ref.current.rotation.y += delta * spin * 1.3;
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}

function Solid({ geometry, color, scale }) {
  return (
    <mesh scale={scale}>
      {geometry}
      <meshStandardMaterial color={color} metalness={0.85} roughness={0.22} envMapIntensity={1} />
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
      const r = 2.6 + Math.random() * 2.2;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      p[i * 3] = r * Math.sin(ph) * Math.cos(th);
      p[i * 3 + 1] = r * Math.sin(ph) * Math.sin(th) * 0.7;
      p[i * 3 + 2] = r * Math.cos(ph) - 1;
      const col = pal[i % 3];
      c[i * 3] = col.r;
      c[i * 3 + 1] = col.g;
      c[i * 3 + 2] = col.b;
    }
    return { positions: p, colors: c };
  }, [count]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.04;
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
        opacity={0.75}
        depthWrite={false}
      />
    </points>
  );
}

/* Gentle floating motion for the whole mockup */
function Float({ children }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (ref.current) ref.current.position.y = Math.sin(clock.elapsedTime * 0.8) * 0.07;
  });
  return <group ref={ref}>{children}</group>;
}

export default function HomeScene({ active = true }) {
  const mobile = useMemo(
    () => window.matchMedia("(max-width: 768px), (pointer: coarse)").matches,
    []
  );

  return (
    <Canvas
      className="hm-scene"
      frameloop={active ? "always" : "never"}
      dpr={[1, mobile ? 1.25 : 1.75]}
      camera={{ position: [0, 0, mobile ? 9.6 : 8.2], fov: 40 }}
      gl={{ antialias: !mobile, alpha: true, powerPreference: "high-performance" }}
      style={{ pointerEvents: "none" }}
    >
      <Studio />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 4, 5]} intensity={1.1} />
      <pointLight position={[4, 2.5, 3]} color={CYAN} intensity={30} />
      <pointLight position={[-4, -2.5, 2]} color={VIOLET} intensity={26} />

      <Rig mobile={mobile}>
        <Float>
          <BrowserWindow />
          <Layer offset={[0.35, -0.3]} z={-0.45} color={VIOLET} />
          <Layer offset={[0.7, -0.6]} z={-0.9} color={CYAN} />
        </Float>

        <Orbit radius={2.7} tilt={[1.15, 0.2, 0.3]} speed={0.6} color={BLUE} />
        <Orbit radius={3.1} tilt={[0.6, -0.5, -0.4]} speed={-0.35} color={VIOLET} size={0.05} />

        <Sparkle position={[2.35, 1.75, 0.6]} size={0.42} />
        <Sparkle position={[-2.3, -1.6, 0.8]} size={0.2} />

        <Drift position={[-2.5, 1.5, 0.3]} speed={0.9} spin={0.5}>
          <Solid color={VIOLET} scale={0.28} geometry={<boxGeometry args={[1, 1, 1]} />} />
        </Drift>
        <Drift position={[2.6, -1.4, 0.5]} speed={1.1} spin={0.6}>
          <Solid color={BLUE} scale={0.3} geometry={<octahedronGeometry args={[1, 0]} />} />
        </Drift>
        <Drift position={[-2.1, -1.9, 0.6]} speed={1.2} spin={0.5}>
          <Solid color={CYAN} scale={0.22} geometry={<tetrahedronGeometry args={[1, 0]} />} />
        </Drift>

        <Dust count={mobile ? 50 : 120} />
      </Rig>
    </Canvas>
  );
}