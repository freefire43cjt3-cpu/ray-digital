import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Float,
  Lightformer,
  PerformanceMonitor,
  RoundedBox,
} from "@react-three/drei";
import * as THREE from "three";
import {
  CARD,
  DESKTOP,
  KEYS,
  PHONE,
  paintCard,
  paintDesktop,
  paintImageCover,
  paintKeyboard,
  paintPhone,
  resolveSrc,
} from "./ScreenArt";
import FpsLimit from "../FpsLimit";

/* Palette sampled from the RAY DIGITAL logo */
const CYAN = "#1ac1fd";
const BLUE = "#1b5efc";
const VIOLET = "#9639fc";

const METAL = { color: "#2a2f42", metalness: 0.92, roughness: 0.3, envMapIntensity: 1.1 };
const DARK_METAL = { color: "#161a2b", metalness: 0.85, roughness: 0.34, envMapIntensity: 1 };

/* ============================================================
   Textures: website previews drawn on canvases (or your screenshots)
   ============================================================ */
function makeCanvasTexture(size, scale, paint) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(size.w * scale);
  canvas.height = Math.round(size.h * scale);
  const ctx = canvas.getContext("2d");
  ctx.scale(scale, scale);
  paint(ctx);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  /* screens are drawn flat and face the camera, so mipmaps are not needed.
     Skipping them saves a third of the texture memory and the build time. */
  texture.generateMipmaps = false;
  texture.minFilter = THREE.LinearFilter;
  texture.anisotropy = 4;
  return { canvas, ctx, texture };
}

function useTextures(projects, mobile) {
  const invalidate = useThree((s) => s.invalidate);

  const set = useMemo(() => {
    /* The stage shows the screen at roughly 600px, so 1024px wide is plenty */
    const scale = mobile ? 0.6 : 0.8;
    return {
      keys: makeCanvasTexture(KEYS, mobile ? 0.5 : 0.75, (c) => paintKeyboard(c)),
      items: projects.map((p) => ({
        screen: makeCanvasTexture(DESKTOP, scale, (c) => paintDesktop(c, p)),
        /* only the devices that use them get a phone or card texture */
        phone: p.device === "laptop" ? makeCanvasTexture(PHONE, scale, (c) => paintPhone(c, p)) : null,
        card: p.device === "monitor" ? makeCanvasTexture(CARD, scale, (c) => paintCard(c, p)) : null,
      })),
    };
  }, [projects, mobile]);

  /* If a project has a real screenshot, replace the illustrative preview */
  useEffect(() => {
    let alive = true;
    const swap = (entry, src) => {
      if (!src) return;
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (!alive) return;
        const { canvas, ctx, texture } = entry;
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        paintImageCover(ctx, img, canvas.width, canvas.height);
        texture.needsUpdate = true;
        invalidate();
      };
      img.src = resolveSrc(src);
    };
    projects.forEach((p, i) => {
      swap(set.items[i].screen, p.image);
      if (set.items[i].phone) swap(set.items[i].phone, p.mobileImage);
    });
    return () => {
      alive = false;
    };
  }, [projects, set, invalidate]);

  useEffect(
    () => () => {
      set.keys.texture.dispose();
      set.items.forEach((it) => {
        it.screen.texture.dispose();
        if (it.phone) it.phone.texture.dispose();
        if (it.card) it.card.texture.dispose();
      });
    },
    [set]
  );

  return set;
  
}

/* ============================================================
   Device building blocks
   ============================================================ */
function Screen({ map, w, h, position = [0, 0, 0] }) {
  return (
    <group position={position}>
      <mesh>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={map} toneMapped={false} />
      </mesh>
      {/* thin reflective glass over the screen */}
      <mesh position={[0, 0, 0.004]} renderOrder={2}>
        <planeGeometry args={[w, h]} />
        <meshStandardMaterial
          color="#ffffff"
          transparent
          opacity={0.06}
          metalness={1}
          roughness={0.08}
          envMapIntensity={1.6}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function GlowEdges({ w, h, d, color, opacity = 0.55, position = [0, 0, 0] }) {
  const geo = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(w, h, d)), [w, h, d]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <lineSegments geometry={geo} position={position}>
      <lineBasicMaterial color={color} transparent opacity={opacity} toneMapped={false} />
    </lineSegments>
  );
}

/* ---------- Laptop (+ phone) ---------- */
function Phone({ tex }) {
  return (
    <group>
      <RoundedBox args={[0.98, 1.95, 0.1]} radius={0.14} smoothness={4}>
        <meshStandardMaterial {...DARK_METAL} />
      </RoundedBox>
      <Screen map={tex} w={0.88} h={1.79} position={[0, 0, 0.052]} />
    </group>
  );
}

function Laptop({ tex, keys, phoneTex, showPhone }) {
  return (
    <group>
      <RoundedBox args={[3.3, 0.14, 2.2]} radius={0.06} smoothness={4} position={[0, 0.07, 0]}>
        <meshStandardMaterial {...METAL} />
      </RoundedBox>
      <mesh position={[0, 0.143, -0.3]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.9, 1.45]} />
        <meshBasicMaterial map={keys} toneMapped={false} />
      </mesh>
      <RoundedBox args={[1.1, 0.01, 0.62]} radius={0.04} smoothness={3} position={[0, 0.145, 0.72]}>
        <meshStandardMaterial color="#222740" metalness={0.8} roughness={0.35} />
      </RoundedBox>

      {/* lid, hinged at the back edge */}
      <group position={[0, 0.14, -1.05]} rotation={[-0.2, 0, 0]}>
        <RoundedBox args={[3.3, 2.15, 0.09]} radius={0.06} smoothness={4} position={[0, 1.075, 0]}>
          <meshStandardMaterial {...METAL} />
        </RoundedBox>
        <Screen map={tex} w={3.1} h={1.94} position={[0, 1.075, 0.047]} />
        <GlowEdges w={3.3} h={2.15} d={0.09} color={CYAN} opacity={0.4} position={[0, 1.075, 0]} />
      </group>

      {showPhone && (
        <group position={[2.25, 1.0, 0.95]} rotation={[0, -0.38, 0.04]} scale={0.8}>
          <Phone tex={phoneTex} />
        </group>
      )}
    </group>
  );
}

/* ---------- Floating browser window (+ plate) ---------- */
function Spin({ speed = 0.5, children, ...props }) {
  const ref = useRef();
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * speed;
  });
  return (
    <group {...props}>
      <group ref={ref}>{children}</group>
    </group>
  );
}

function Plate() {
  return (
    <group>
      <mesh>
        <cylinderGeometry args={[0.62, 0.55, 0.07, 48]} />
        <meshStandardMaterial color="#efe6d4" metalness={0.15} roughness={0.35} envMapIntensity={1} />
      </mesh>
      <mesh position={[0, 0.04, 0]}>
        <cylinderGeometry args={[0.44, 0.44, 0.02, 48]} />
        <meshStandardMaterial color="#d8cdb6" metalness={0.1} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.1, 0]}>
        <sphereGeometry args={[0.17, 24, 24]} />
        <meshStandardMaterial color="#c9a96e" metalness={1} roughness={0.25} envMapIntensity={1.4} />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.036, 0]}>
        <torusGeometry args={[0.6, 0.025, 12, 64]} />
        <meshStandardMaterial color="#c9a96e" metalness={1} roughness={0.3} />
      </mesh>
    </group>
  );
}

function BrowserWindow({ tex, accent }) {
  return (
    <group position={[0, 1.85, 0]}>
      {/* layered pages behind, for depth */}
      <group position={[0.42, -0.22, -0.95]}>
        <RoundedBox args={[4.2, 2.95, 0.04]} radius={0.1} smoothness={3}>
          <meshStandardMaterial color={accent} transparent opacity={0.16} metalness={0.8} roughness={0.2} />
        </RoundedBox>
        <GlowEdges w={4.2} h={2.95} d={0.04} color={accent} opacity={0.5} />
      </group>
      <group position={[0.2, -0.1, -0.48]}>
        <RoundedBox args={[4.2, 2.95, 0.05]} radius={0.1} smoothness={3}>
          <meshStandardMaterial color={VIOLET} transparent opacity={0.14} metalness={0.8} roughness={0.2} />
        </RoundedBox>
        <GlowEdges w={4.2} h={2.95} d={0.05} color={VIOLET} opacity={0.5} />
      </group>

      {/* main window */}
      <RoundedBox args={[4.2, 2.95, 0.14]} radius={0.1} smoothness={4}>
        <meshStandardMaterial {...DARK_METAL} />
      </RoundedBox>
      <GlowEdges w={4.2} h={2.95} d={0.14} color={CYAN} opacity={0.55} />
      <RoundedBox args={[4.1, 0.3, 0.02]} radius={0.05} smoothness={3} position={[0, 1.25, 0.075]}>
        <meshStandardMaterial color="#262b42" metalness={0.6} roughness={0.4} />
      </RoundedBox>
      {[CYAN, BLUE, VIOLET].map((c, i) => (
        <mesh key={c} position={[-1.9 + i * 0.14, 1.25, 0.095]}>
          <sphereGeometry args={[0.035, 14, 14]} />
          <meshBasicMaterial color={c} toneMapped={false} />
        </mesh>
      ))}
      <RoundedBox args={[2.3, 0.14, 0.01]} radius={0.05} smoothness={3} position={[0.3, 1.25, 0.095]}>
        <meshStandardMaterial color="#12162a" metalness={0.5} roughness={0.5} />
      </RoundedBox>
      <Screen map={tex} w={4.0} h={2.5} position={[0, -0.15, 0.076]} />
    </group>
  );
}

/* ---------- Monitor (+ listing card) ---------- */
function Monitor({ tex, cardTex, showCard, accent }) {
  return (
    <group>
      <RoundedBox args={[1.7, 0.07, 0.95]} radius={0.03} smoothness={3} position={[0, 0.035, 0]}>
        <meshStandardMaterial {...METAL} />
      </RoundedBox>
      <RoundedBox args={[0.3, 1.0, 0.12]} radius={0.04} smoothness={3} position={[0, 0.57, -0.12]}>
        <meshStandardMaterial {...METAL} />
      </RoundedBox>
      <group position={[0, 2.4, 0]}>
        <RoundedBox args={[4.3, 2.65, 0.16]} radius={0.08} smoothness={4}>
          <meshStandardMaterial {...DARK_METAL} />
        </RoundedBox>
        <GlowEdges w={4.3} h={2.65} d={0.16} color={CYAN} opacity={0.45} />
        <Screen map={tex} w={4.0} h={2.5} position={[0, 0, 0.082]} />
      </group>

      {showCard && (
        <group position={[2.55, 1.35, 1.0]} rotation={[0, -0.4, 0]}>
          <RoundedBox args={[1.6, 1.12, 0.05]} radius={0.08} smoothness={3}>
            <meshStandardMaterial color="#ffffff" metalness={0.2} roughness={0.4} />
          </RoundedBox>
          <Screen map={cardTex} w={1.5} h={1.05} position={[0, 0, 0.027]} />
          <GlowEdges w={1.6} h={1.12} d={0.05} color={accent} opacity={0.7} />
        </group>
      )}
    </group>
  );
}

/* ============================================================
   One project = one model, with slide in / out
   ============================================================ */
function Model({ project, tex, keys, reduced }) {
  const showCompanion = !project.image;
  const phoneTex = tex.phone ? tex.phone.texture : null;
  const showPhone = showCompanion || Boolean(project.mobileImage);

  if (project.device === "browser") {
    return (
      <group>
        <BrowserWindow tex={tex.screen.texture} accent={project.accent} />
        <Spin speed={reduced ? 0 : 0.6} position={[-2.55, 1.05, 1.1]} rotation={[0.95, 0.2, 0.35]}>
          <Plate />
        </Spin>
      </group>
    );
  }
  if (project.device === "monitor") {
    return (
      <group scale={0.82}>
        <Monitor
          tex={tex.screen.texture}
          cardTex={tex.card ? tex.card.texture : null}
          showCard={showCompanion && Boolean(tex.card)}
          accent={project.accent}
        />
      </group>
    );
  }
  return (
    <group position={[-0.3, 0, 0]}>
      <Laptop tex={tex.screen.texture} keys={keys} phoneTex={phoneTex} showPhone={showPhone} />
    </group>
  );
}

function Slide({ i, index, reduced, children }) {
  const ref = useRef();
  const t = useRef(i === index ? 1 : 0);

  useFrame((state, delta) => {
    const g = ref.current;
    if (!g) return;
    const target = i === index ? 1 : 0;
    t.current = THREE.MathUtils.damp(t.current, target, reduced ? 60 : 4.2, delta);
    if (Math.abs(t.current - target) < 0.002) t.current = target;
    else state.invalidate();
    const dir = Math.sign(i - index) || 1;
    const out = 1 - t.current;
    g.visible = t.current > 0.01;
    g.position.x = dir * out * 7;
    g.rotation.y = -dir * out * 1.1;
    g.scale.setScalar(0.55 + 0.45 * t.current);
  });

  return <group ref={ref}>{children}</group>;
}

/* Scene leans toward the pointer, the scroll position, and the hover state */
function Rig({ mobile, reduced, progress, hover, children }) {
  const group = useRef();
  const target = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (mobile || reduced) return undefined;
    const onMove = (e) => {
      target.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      target.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mobile, reduced]);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const t = state.clock.elapsedTime;
    const idle = reduced ? 0 : 1;
    const px = mobile ? Math.sin(t * 0.4) * 0.5 * idle : target.current.x;
    const py = mobile ? Math.cos(t * 0.3) * 0.3 * idle : target.current.y;
    const ry = px * 0.42;
    const rx = py * 0.14 - (progress.current - 0.5) * 0.25;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, ry, 3, delta);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, rx, 3, delta);
    const s = hover.current ? 1.04 : 1;
    g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, s, 4, delta));
  });

  return <group ref={group}>{children}</group>;
}

/* Floor rings and the accent light take the colour of the active project */
function Accent({ projects, index }) {
  const light = useRef();
  const ringA = useRef();
  const ringB = useRef();
  const colors = useMemo(() => projects.map((p) => new THREE.Color(p.accent)), [projects]);

  useFrame((state, delta) => {
    const l = light.current;
    if (!l) return;
    const c = colors[index] || colors[0];
    const k = 1 - Math.exp(-4 * delta);
    l.color.lerp(c, k);
    if (ringA.current) ringA.current.color.copy(l.color);
    if (ringB.current) ringB.current.color.copy(l.color);
    const diff = Math.abs(l.color.r - c.r) + Math.abs(l.color.g - c.g) + Math.abs(l.color.b - c.b);
    if (diff > 0.003) state.invalidate();
  });

  return (
    <>
      <pointLight ref={light} position={[-3.2, 3.2, 3.2]} intensity={34} color={projects[0].accent} />
      <group position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <mesh>
          <circleGeometry args={[3.3, 64]} />
          <meshBasicMaterial color="#0a0e24" transparent opacity={0.55} />
        </mesh>
        <mesh position={[0, 0, 0.002]}>
          <ringGeometry args={[3.25, 3.31, 128]} />
          <meshBasicMaterial ref={ringA} color="#ffffff" transparent opacity={0.9} toneMapped={false} />
        </mesh>
        <mesh position={[0, 0, 0.002]}>
          <ringGeometry args={[2.35, 2.375, 128]} />
          <meshBasicMaterial ref={ringB} color="#ffffff" transparent opacity={0.35} toneMapped={false} />
        </mesh>
      </group>
    </>
  );
}

function Dust({ count }) {
  const ref = useRef();
  const { positions, colors } = useMemo(() => {
    const p = new Float32Array(count * 3);
    const c = new Float32Array(count * 3);
    const pal = [new THREE.Color(CYAN), new THREE.Color(BLUE), new THREE.Color(VIOLET)];
    for (let i = 0; i < count; i += 1) {
      const r = 3 + Math.random() * 3.5;
      const th = Math.random() * Math.PI * 2;
      p[i * 3] = Math.cos(th) * r;
      p[i * 3 + 1] = Math.random() * 4.5;
      p[i * 3 + 2] = Math.sin(th) * r - 1;
      const col = pal[i % 3];
      c[i * 3] = col.r;
      c[i * 3 + 1] = col.g;
      c[i * 3 + 2] = col.b;
    }
    return { positions: p, colors: c };
  }, [count]);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.03;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial vertexColors size={0.045} sizeAttenuation transparent opacity={0.7} depthWrite={false} />
    </points>
  );
}

function Content({ projects, index, reduced, mobile, progress, hover }) {
  const textures = useTextures(projects, mobile);

  return (
    <>
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 5, 3]} scale={[10, 3, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.5} position={[-6, 1.5, 2]} scale={[3, 6, 1]} color={CYAN} rotation-y={Math.PI / 2} />
        <Lightformer form="rect" intensity={1.5} position={[6, 1.5, 2]} scale={[3, 6, 1]} color={VIOLET} rotation-y={-Math.PI / 2} />
        <Lightformer form="ring" intensity={1} position={[0, 2, -6]} scale={6} color={BLUE} />
      </Environment>

      <ambientLight intensity={0.22} />
      <directionalLight position={[4, 6, 5]} intensity={1.1} />
      <pointLight position={[3.5, 1.5, -3]} color={BLUE} intensity={22} />
      <Accent projects={projects} index={index} />

      <Rig mobile={mobile} reduced={reduced} progress={progress} hover={hover}>
        {projects.map((p, i) => (
          <Slide key={p.id} i={i} index={index} reduced={reduced}>
            {reduced ? (
              <Model project={p} tex={textures.items[i]} keys={textures.keys.texture} reduced />
            ) : (
              <Float speed={1.4} rotationIntensity={0.12} floatIntensity={0.3}>
                <Model project={p} tex={textures.items[i]} keys={textures.keys.texture} reduced={false} />
              </Float>
            )}
          </Slide>
        ))}
        <Dust count={mobile ? 40 : 90} />
      </Rig>

      <ContactShadows
        position={[0, 0.001, 0]}
        opacity={0.6}
        scale={13}
        blur={2.6}
        far={4.5}
        resolution={mobile ? 128 : 256}
        color="#02030a"
        frames={reduced ? 1 : Infinity}
      />
    </>
  );
}

export default function WorkScene({ projects, index, active = true, reduced = false, mobile = false, progress, hover }) {
  const maxDpr = mobile ? 1.25 : 1.6;
  const [dpr, setDpr] = useState(maxDpr);

  return (
    <Canvas
      frameloop={reduced || active ? "demand" : "never"}
      dpr={dpr}
      camera={{ position: [0, 1.7, mobile ? 10.4 : 8.6], fov: 35 }}
      gl={{ antialias: !mobile, alpha: true }}
      onCreated={({ camera }) => camera.lookAt(0, 1.2, 0)}
      style={{ pointerEvents: "none" }}
    >
      {!reduced && active && <FpsLimit fps={60} />}
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(maxDpr)} />
      <Content
        projects={projects}
        index={index}
        reduced={reduced}
        mobile={mobile}
        progress={progress}
        hover={hover}
      />
    </Canvas>
  );
}