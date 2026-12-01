import { Component, Suspense, useEffect, useMemo, useRef, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { CARS } from "@/lib/cars";

const BAY_W = 3.2;
const SHUTTER_SPEED = 2.2;
const DRIVE_SPEED = 1.6;
const OUT_Z = 3.2;
const IN_Z = -1.6;

const bayX = (i: number) => (i - (CARS.length - 1) / 2) * BAY_W;

function canvasTex(draw: (c: CanvasRenderingContext2D, s: number) => void, size = 512, repeat: [number, number] = [1, 1]) {
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const ctx = cv.getContext("2d")!;
  draw(ctx, size);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat[0], repeat[1]);
  t.anisotropy = 8;
  return t;
}

function useTextures() {
  return useMemo(() => {
    const concrete = canvasTex((c, s) => {
      c.fillStyle = "#4a4744";
      c.fillRect(0, 0, s, s);
      for (let i = 0; i < 6000; i++) {
        const g = 50 + Math.random() * 40;
        c.fillStyle = `rgba(${g},${g - 2},${g - 4},0.35)`;
        c.fillRect(Math.random() * s, Math.random() * s, 2, 2);
      }
      c.strokeStyle = "rgba(20,18,16,0.6)";
      c.lineWidth = 3;
      c.strokeRect(0, 0, s, s);
    }, 512, [8, 4]);
    const shutter = canvasTex((c, s) => {
      for (let y = 0; y < s; y += 32) {
        const grd = c.createLinearGradient(0, y, 0, y + 32);
        grd.addColorStop(0, "#b9b6b0");
        grd.addColorStop(0.5, "#8f8b85");
        grd.addColorStop(1, "#55524e");
        c.fillStyle = grd;
        c.fillRect(0, y, s, 32);
      }
      c.fillStyle = "rgba(0,0,0,0.15)";
      for (let i = 0; i < 300; i++) c.fillRect(Math.random() * s, Math.random() * s, 1, 6);
    });
    const brick = canvasTex((c, s) => {
      c.fillStyle = "#2a2522";
      c.fillRect(0, 0, s, s);
      const bh = 32, bw = 96;
      for (let r = 0; r < s / bh; r++) {
        for (let x = -bw; x < s; x += bw) {
          const off = r % 2 ? bw / 2 : 0;
          const l = 28 + Math.random() * 14;
          c.fillStyle = `hsl(14, 30%, ${l}%)`;
          c.fillRect(x + off + 3, r * bh + 3, bw - 6, bh - 6);
        }
      }
    }, 512, [6, 2]);
    return { concrete, shutter, brick };
  }, []);
}

class ModelErrorBoundary extends Component<
  { children: ReactNode; fallback?: ReactNode | ((error: Error | null) => ReactNode) },
  { hasError: boolean; error: Error | null }
> {
  override state: { hasError: boolean; error: Error | null } = { hasError: false, error: null };
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  override componentDidCatch(error: Error) {
    console.error("3D Garage error:", error);
  }
  override render() {
    if (!this.state.hasError) return this.props.children;
    const fb = this.props.fallback;
    return typeof fb === "function" ? fb(this.state.error) : (fb ?? null);
  }
}

function CarModel({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const obj = useMemo(() => {
    const o = scene.clone(true);
    const box = new THREE.Box3().setFromObject(o);
    const size = box.getSize(new THREE.Vector3());
    const s = 2.1 / Math.max(size.x, size.z);
    o.scale.setScalar(s);
    const b2 = new THREE.Box3().setFromObject(o);
    const c = b2.getCenter(new THREE.Vector3());
    o.position.set(-c.x, -b2.min.y, -c.z);
    // face +z (toward camera): orient long axis along z
    const wrap = new THREE.Group();
    wrap.add(o);
    if (size.x > size.z) wrap.rotation.y = Math.PI / 2;
    o.traverse((m) => {
      if ((m as THREE.Mesh).isMesh) m.castShadow = true;
    });
    return wrap;
  }, [scene]);
  return <primitive object={obj} />;
}

type Anim = { shutter: number; drive: number };

function Bay({ index, selected, onSelect, tex }: { index: number; selected: number | null; onSelect: (i: number) => void; tex: ReturnType<typeof useTextures> }) {
  const car = CARS[index]!;
  const shutterRef = useRef<THREE.Mesh>(null);
  const carRef = useRef<THREE.Group>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const anim = useRef<Anim>({ shutter: 0, drive: 0 });
  const open = selected === index;

  useFrame((_, d) => {
    const dt = Math.min(d, 0.05);
    const a = anim.current;
    if (open) {
      a.shutter = Math.min(1, a.shutter + dt * SHUTTER_SPEED);
      if (a.shutter > 0.75) a.drive = Math.min(1, a.drive + dt * DRIVE_SPEED);
    } else {
      a.drive = Math.max(0, a.drive - dt * DRIVE_SPEED * 1.4);
      if (a.drive < 0.05) a.shutter = Math.max(0, a.shutter - dt * SHUTTER_SPEED);
    }
    const se = a.shutter * a.shutter * (3 - 2 * a.shutter);
    const de = a.drive * a.drive * (3 - 2 * a.drive);
    if (shutterRef.current) {
      shutterRef.current.position.y = 1.15 + se * 2.15;
      shutterRef.current.scale.y = 1 - se * 0.85;
    }
    if (carRef.current) {
      carRef.current.position.z = IN_Z + (OUT_Z - IN_Z) * de;
      const spin = a.drive >= 1 ? carRef.current.rotation.y + dt * 0.5 : carRef.current.rotation.y * Math.exp(-6 * dt);
      carRef.current.rotation.y = spin;
    }
    if (lightRef.current) lightRef.current.intensity = 2 + se * 18;
  });

  const x = bayX(index);
  return (
    <group position={[x, 0, 0]}>
      {/* interior */}
      <mesh position={[0, 1.3, -3.2]} receiveShadow>
        <planeGeometry args={[BAY_W - 0.3, 2.6]} />
        <meshStandardMaterial map={tex.brick} roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.55, -1.6]} rotation-x={Math.PI / 2}>
        <planeGeometry args={[BAY_W - 0.3, 3.2]} />
        <meshStandardMaterial color="#1b1917" roughness={1} />
      </mesh>
      <pointLight ref={lightRef} position={[0, 2.2, -1.2]} color="#ffb36b" distance={7} decay={1.6} castShadow={false} />
      <mesh position={[0, 2.45, -1.4]}>
        <boxGeometry args={[1.2, 0.05, 0.12]} />
        <meshStandardMaterial color="#fff2dc" emissive="#ffd9a0" emissiveIntensity={3} />
      </mesh>
      {/* pillars */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (BAY_W / 2 - 0.1), 1.6, -1.6]} castShadow receiveShadow>
          <boxGeometry args={[0.2, 3.2, 3.4]} />
          <meshStandardMaterial color="#3a3633" roughness={0.8} />
        </mesh>
      ))}
      {/* header beam with number */}
      <mesh position={[0, 2.95, 0.08]} castShadow>
        <boxGeometry args={[BAY_W, 0.9, 0.3]} />
        <meshStandardMaterial color="#26231f" roughness={0.6} metalness={0.3} />
      </mesh>
      <mesh position={[0, 2.95, 0.235]}>
        <planeGeometry args={[BAY_W - 0.2, 0.08]} />
        <meshStandardMaterial color="#e8541c" emissive="#e8541c" emissiveIntensity={open ? 2.5 : 0.6} />
      </mesh>
      {/* shutter */}
      <mesh
        ref={shutterRef}
        position={[0, 1.15, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(index);
        }}
        onPointerOver={() => (document.body.style.cursor = "pointer")}
        onPointerOut={() => (document.body.style.cursor = "")}
        castShadow
      >
        <boxGeometry args={[BAY_W - 0.4, 2.3, 0.06]} />
        <meshStandardMaterial map={tex.shutter} metalness={0.6} roughness={0.45} />
      </mesh>
      {/* turntable */}
      <mesh position={[0, 0.02, OUT_Z]} receiveShadow>
        <cylinderGeometry args={[1.2, 1.25, 0.04, 48]} />
        <meshStandardMaterial color="#6b6660" metalness={0.5} roughness={0.5} />
      </mesh>
      <group
        ref={carRef}
        position={[0, 0.04, IN_Z]}
        onClick={(e) => {
          e.stopPropagation();
          onSelect(index);
        }}
      >
        <ModelErrorBoundary>
          <Suspense fallback={null}>
            <CarModel url={car.model} />
          </Suspense>
        </ModelErrorBoundary>
      </group>
    </group>
  );
}

function CameraRig({ focus }: { focus: number | null }) {
  const { camera, size } = useThree();
  const target = useRef(new THREE.Vector3());
  useFrame((_, d) => {
    const dt = Math.min(d, 0.05);
    const portrait = size.width / size.height < 1;
    const narrow = size.width < 900;
    let px: number, py: number, pz: number, tx: number, tz: number;
    if (focus === null) {
      px = 0; tx = 0; tz = 0;
      py = portrait ? 5.5 : 4.4;
      pz = portrait ? 24 : narrow ? 17 : 14;
    } else {
      px = bayX(focus) + (portrait ? 0 : -1.8);
      tx = bayX(focus) + (portrait ? 0 : -2);
      tz = OUT_Z - 1;
      py = portrait ? 3 : 2.4;
      pz = OUT_Z + (portrait ? 7.5 : 5.5);
    }
    const k = 1 - Math.exp(-2.5 * dt);
    camera.position.lerp(new THREE.Vector3(px, py, pz), k);
    target.current.lerp(new THREE.Vector3(tx, portrait && focus !== null ? -0.6 : 0.9, tz), k);
    camera.lookAt(target.current);
  });
  return null;
}

function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return null;
}

export default function Garage({ selected, onSelect }: { selected: number | null; onSelect: (i: number | null) => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  return (
    <div ref={wrap} className="absolute inset-0">
      <ModelErrorBoundary
        fallback={(err) => (
          <div className="grid h-full w-full place-items-center bg-background p-6 text-center text-sm text-muted-foreground">
            <div>
              <p>3D preview unavailable in this browser. Scroll down to browse the collection.</p>
              {err?.message && <p className="mt-2 text-xs opacity-60">{err.message}</p>}
            </div>
          </div>
        )}
      >
        <Canvas
          shadows
          dpr={[1, 1.75]}
          camera={{ position: [0, 4, 14], fov: 42 }}
          onPointerMissed={() => onSelect(null)}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
        >
          <Scene selected={selected} onSelect={(i) => onSelect(i)} />
          <ModelErrorBoundary>
            <Suspense fallback={null}>
              {CARS.map((c) => (
                <Preload key={c.id} url={c.model} />
              ))}
              <Ready onReady={() => wrap.current?.setAttribute("data-scene-ready", "true")} />
            </Suspense>
          </ModelErrorBoundary>
        </Canvas>
      </ModelErrorBoundary>
    </div>
  );
}

function Preload({ url }: { url: string }) {
  useGLTF(url);
  return null;
}

function Scene({ selected, onSelect }: { selected: number | null; onSelect: (i: number) => void }) {
  const tex = useTextures();
  const totalW = CARS.length * BAY_W + 2;
  return (
    <>
      <color attach="background" args={["#14110f"]} />
      <fog attach="fog" args={["#14110f", 14, 34]} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 8, 8]} intensity={1.4} color="#ffe6cc" castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-10} shadow-camera-right={10} shadow-camera-top={8} shadow-camera-bottom={-4} />
      <spotLight position={[0, 7, 9]} angle={0.7} penumbra={0.8} intensity={30} color="#ff8a4c" />
      <Environment resolution={128}>
        <Lightformer intensity={2} position={[0, 5, 2]} scale={[12, 3, 1]} color="#ffe2c4" />
        <Lightformer intensity={1.2} color="#e8541c" position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[16, 1, 1]} />
        <Lightformer intensity={0.8} color="#8fb4c8" position={[6, 2, 2]} rotation-y={-Math.PI / 2} scale={[16, 1, 1]} />
      </Environment>
      {/* floor */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0, 2]} receiveShadow>
        <planeGeometry args={[60, 30]} />
        <meshStandardMaterial map={tex.concrete} roughness={0.75} metalness={0.1} />
      </mesh>
      {/* floor stripe */}
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.005, 1.0]}>
        <planeGeometry args={[totalW, 0.12]} />
        <meshStandardMaterial color="#e8b21c" roughness={0.6} />
      </mesh>
      {/* facade */}
      <mesh position={[0, 4.2, -0.05]}>
        <planeGeometry args={[totalW + 30, 2.6]} />
        <meshStandardMaterial map={tex.brick} roughness={0.9} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * (totalW / 2 + 7.5), 1.6, -0.05]}>
          <planeGeometry args={[15, 3.2]} />
          <meshStandardMaterial map={tex.brick} roughness={0.9} />
        </mesh>
      ))}
      {CARS.map((c, i) => (
        <Bay key={c.id} index={i} selected={selected} onSelect={onSelect} tex={tex} />
      ))}
      <ContactShadows position={[0, 0.01, 2]} opacity={0.5} scale={30} blur={2.5} far={4} />
      <CameraRig focus={selected} />
    </>
  );
}
