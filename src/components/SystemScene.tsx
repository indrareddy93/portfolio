import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Html, QuadraticBezierLine, RoundedBox } from "@react-three/drei";
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import * as THREE from "three";
import type { NodeKind, System, SystemEdge, SystemNode, Zone } from "../systems";

// Kept muted so the diagram sits comfortably next to the rest of the page.
export const kindColor: Record<NodeKind, string> = {
  client: "#8b9099",
  bucket: "#5f9f75",
  queue: "#9a7cc4",
  compute: "#d98b45",
  database: "#5480c4",
  network: "#7a72c9",
  proxy: "#3f9c9a",
  cache: "#c9a33a",
};
const errorColor = "#c75a50";

// How tall each shape is, so labels can sit just above it.
const shapeHeight: Record<NodeKind, number> = {
  client: 0.55,
  bucket: 0.95,
  queue: 0.6,
  compute: 1.05,
  database: 1.05,
  network: 0.45,
  proxy: 0.6,
  cache: 0.6,
};

type Palette = {
  floor: string;
  zone: string;
  line: string;
  lineDim: string;
  accent: string;
  mix: THREE.Color;
};

function usePalette(dark: boolean): Palette {
  return useMemo(
    () =>
      dark
        ? {
            floor: "#2a2a27",
            zone: "#33332f",
            line: "#6a6862",
            lineDim: "#34332f",
            accent: "#8fc1ae",
            mix: new THREE.Color("#2a2a27"),
          }
        : {
            floor: "#ebe7de",
            zone: "#e2ddd2",
            line: "#9b968b",
            lineDim: "#d4cfc4",
            accent: "#2f5d50",
            mix: new THREE.Color("#ebe7de"),
          },
    [dark],
  );
}

function Material({ color, glow }: { color: string; glow: boolean }) {
  return (
    <meshStandardMaterial
      color={color}
      roughness={0.55}
      metalness={0.05}
      emissive={color}
      emissiveIntensity={glow ? 0.28 : 0}
    />
  );
}

function Shape({ kind, color, glow }: { kind: NodeKind; color: string; glow: boolean }) {
  const m = <Material color={color} glow={glow} />;
  switch (kind) {
    case "client":
      return (
        <group>
          <RoundedBox args={[1.5, 0.16, 1.05]} radius={0.06} position={[0, 0.3, 0]}>
            {m}
          </RoundedBox>
          <mesh position={[0, 0.39, 0]}>
            <boxGeometry args={[1.28, 0.02, 0.82]} />
            <meshStandardMaterial color="#2a2c30" roughness={0.3} />
          </mesh>
          <mesh position={[0, 0.12, 0]}>
            <cylinderGeometry args={[0.08, 0.14, 0.24, 12]} />
            {m}
          </mesh>
        </group>
      );
    case "bucket":
      return (
        <mesh position={[0, 0.475, 0]}>
          <cylinderGeometry args={[0.72, 0.56, 0.95, 40]} />
          {m}
        </mesh>
      );
    case "queue":
      return (
        <group>
          <RoundedBox args={[1.9, 0.18, 0.9]} radius={0.05} position={[0, 0.09, 0]}>
            {m}
          </RoundedBox>
          {[-0.63, -0.21, 0.21, 0.63].map((x) => (
            <RoundedBox key={x} args={[0.32, 0.32, 0.62]} radius={0.05} position={[x, 0.36, 0]}>
              {m}
            </RoundedBox>
          ))}
        </group>
      );
    case "compute":
      return (
        <RoundedBox args={[1.2, 1.05, 1.2]} radius={0.14} smoothness={4} position={[0, 0.525, 0]}>
          {m}
        </RoundedBox>
      );
    case "database":
      return (
        <group>
          {[0.17, 0.52, 0.87].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <cylinderGeometry args={[0.66, 0.66, 0.32, 40]} />
              {m}
            </mesh>
          ))}
        </group>
      );
    case "network":
      return (
        <mesh position={[0, 0.225, 0]}>
          <cylinderGeometry args={[0.78, 0.78, 0.45, 8]} />
          {m}
        </mesh>
      );
    case "proxy":
    case "cache":
      return (
        <mesh position={[0, 0.3, 0]}>
          <cylinderGeometry args={[0.72, 0.72, 0.6, 6]} />
          {m}
        </mesh>
      );
  }
}

function NodeMesh({ node, state, palette }: { node: SystemNode; state: "active" | "dim" | "idle"; palette: Palette }) {
  const lift = useRef<THREE.Group>(null);
  const base = node.tone === "error" ? errorColor : kindColor[node.kind];
  const color = useMemo(
    () => (state === "dim" ? `#${new THREE.Color(base).lerp(palette.mix, 0.55).getHexString()}` : base),
    [base, state, palette],
  );

  useFrame((_, dt) => {
    if (!lift.current) return;
    const target = state === "active" ? 0.22 : 0;
    lift.current.position.y = THREE.MathUtils.damp(lift.current.position.y, target, 7, dt);
  });

  return (
    <group position={[node.pos[0], 0, node.pos[1]]}>
      <group ref={lift}>
        <Shape kind={node.kind} color={color} glow={state === "active"} />
      </group>
      <Html
        position={[0, shapeHeight[node.kind] + 0.55, 0]}
        center
        zIndexRange={[20, 0]}
        style={{ pointerEvents: "none" }}
      >
        <div className={`node-label${state === "active" ? " is-active" : ""}${state === "dim" ? " is-dim" : ""}`}>
          <span>{node.label}</span>
          <small>{node.service}</small>
        </div>
      </Html>
    </group>
  );
}

function Edge({
  edge,
  from,
  to,
  state,
  palette,
  animate,
}: {
  edge: SystemEdge;
  from: SystemNode;
  to: SystemNode;
  state: "active" | "dim" | "idle";
  palette: Palette;
  animate: boolean;
}) {
  const { start, mid, end, curve } = useMemo(() => {
    const start = new THREE.Vector3(from.pos[0], 0.45, from.pos[1]);
    const end = new THREE.Vector3(to.pos[0], 0.45, to.pos[1]);
    const mid = start.clone().lerp(end, 0.5);
    mid.y += 0.6 + start.distanceTo(end) * 0.16;
    return { start, mid, end, curve: new THREE.QuadraticBezierCurve3(start, mid, end) };
  }, [from, to]);

  const packets = useRef<(THREE.Mesh | null)[]>([]);
  const progress = useRef(Math.random());

  const hue = edge.tone === "error" ? errorColor : palette.accent;
  const lineColor = state === "active" ? hue : state === "dim" ? palette.lineDim : palette.line;
  const count = edge.tone === "error" ? 1 : 3;

  useFrame((_, dt) => {
    if (animate) progress.current += dt * (state === "active" ? 0.42 : 0.16);
    packets.current.forEach((mesh, i) => {
      if (!mesh) return;
      const t = (progress.current + i / count) % 1;
      curve.getPoint(t, mesh.position);
      mesh.scale.setScalar(0.35 + Math.sin(t * Math.PI) * 0.65);
    });
  });

  const labelPos = curve.getPoint(0.5);

  return (
    <group>
      <QuadraticBezierLine
        start={start}
        mid={mid}
        end={end}
        color={lineColor}
        lineWidth={state === "active" ? 2.4 : 1.4}
        dashed={edge.tone === "error"}
        dashSize={0.18}
        gapSize={0.12}
      />
      {state !== "dim" &&
        Array.from({ length: count }, (_, i) => (
          <mesh key={i} ref={(m) => void (packets.current[i] = m)}>
            <sphereGeometry args={[0.09, 16, 16]} />
            <meshBasicMaterial color={hue} />
          </mesh>
        ))}
      {edge.label && (
        <Html
          position={[labelPos.x, labelPos.y + 0.25, labelPos.z]}
          center
          zIndexRange={[19, 0]}
          style={{ pointerEvents: "none" }}
        >
          <div className={`edge-label${state === "dim" ? " is-dim" : ""}`}>{edge.label}</div>
        </Html>
      )}
    </group>
  );
}

function ZonePlate({ zone, palette }: { zone: Zone; palette: Palette }) {
  const [x1, z1] = zone.from;
  const [x2, z2] = zone.to;
  const w = x2 - x1;
  const d = z2 - z1;
  return (
    <group position={[(x1 + x2) / 2, 0.02, (z1 + z2) / 2]}>
      <RoundedBox args={[w, 0.04, d]} radius={0.02}>
        <meshStandardMaterial color={palette.zone} roughness={0.9} />
      </RoundedBox>
      <Html position={[-w / 2 + 0.15, 0.05, d / 2 - 0.15]} zIndexRange={[18, 0]} style={{ pointerEvents: "none" }}>
        <div className="zone-label">{zone.label}</div>
      </Html>
    </group>
  );
}

/** Slow idle sway plus a gentle tilt towards the pointer. */
function Rig({ children, animate }: { children: ReactNode; animate: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame((state, dt) => {
    if (!ref.current) return;
    const t = state.clock.elapsedTime;
    const sway = animate ? Math.sin(t * 0.25) * 0.08 : 0;
    ref.current.rotation.y = THREE.MathUtils.damp(ref.current.rotation.y, sway + state.pointer.x * 0.18, 3, dt);
    ref.current.rotation.x = THREE.MathUtils.damp(ref.current.rotation.x, -state.pointer.y * 0.05, 3, dt);
  });
  return <group ref={ref}>{children}</group>;
}

type Extent = { minX: number; maxX: number; minZ: number; maxZ: number };

function floorExtent(system: System): Extent {
  const xs: number[] = [];
  const zs: number[] = [];
  system.nodes.forEach((n) => (xs.push(n.pos[0]), zs.push(n.pos[1])));
  system.zones?.forEach((z) => (xs.push(z.from[0], z.to[0]), zs.push(z.from[1], z.to[1])));
  const pad = 1.4;
  return {
    minX: Math.min(...xs) - pad,
    maxX: Math.max(...xs) + pad,
    minZ: Math.min(...zs) - pad,
    maxZ: Math.max(...zs) + pad,
  };
}

function Floor({ extent, palette }: { extent: Extent; palette: Palette }) {
  const { minX, maxX, minZ, maxZ } = extent;
  return (
    <RoundedBox
      args={[maxX - minX, 0.22, maxZ - minZ]}
      radius={0.1}
      position={[(minX + maxX) / 2, -0.11, (minZ + maxZ) / 2]}
    >
      <meshStandardMaterial color={palette.floor} roughness={0.95} />
    </RoundedBox>
  );
}

const VIEW_DIR = new THREE.Vector3(3.5, 10, 12).normalize();

/**
 * Moves the camera to the closest distance where the whole floor (plus room for
 * labels above the nodes) fits inside the canvas, whatever its aspect ratio.
 */
function FitCamera({ extent }: { extent: Extent }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const width = useThree((s) => s.size.width);
  const height = useThree((s) => s.size.height);
  const goal = useRef<THREE.Vector3 | null>(null);
  const snapped = useRef(false);

  const { center, corners } = useMemo(() => {
    const { minX, maxX, minZ, maxZ } = extent;
    const center = new THREE.Vector3((minX + maxX) / 2, 0.4, (minZ + maxZ) / 2);
    const corners: THREE.Vector3[] = [];
    for (const x of [minX, maxX])
      for (const y of [-0.2, 2.1]) for (const z of [minZ, maxZ]) corners.push(new THREE.Vector3(x, y, z));
    return { center, corners };
  }, [extent]);

  useEffect(() => {
    const probe = camera.clone();
    probe.aspect = width / height;
    probe.updateProjectionMatrix();
    const p = new THREE.Vector3();
    // Leave a little room at the top for the stage's overlay text.
    const fits = (d: number) => {
      probe.position.copy(center).addScaledVector(VIEW_DIR, d);
      probe.lookAt(center);
      probe.updateMatrixWorld();
      return corners.every((c) => {
        p.copy(c).project(probe);
        return Math.abs(p.x) <= 0.95 && p.y <= 0.8 && p.y >= -0.95;
      });
    };
    let lo = 1;
    let hi = 120;
    for (let i = 0; i < 28; i++) {
      const mid = (lo + hi) / 2;
      if (fits(mid)) hi = mid;
      else lo = mid;
    }
    goal.current = center.clone().addScaledVector(VIEW_DIR, hi);
    if (!snapped.current) {
      camera.position.copy(goal.current);
      camera.lookAt(center);
      snapped.current = true;
    }
  }, [camera, center, corners, width, height]);

  useFrame((_, dt) => {
    if (!goal.current) return;
    camera.position.lerp(goal.current, 1 - Math.exp(-5 * dt));
    camera.lookAt(center);
  });

  return null;
}

type SceneProps = {
  system: System;
  activeNodes: string[];
  dark: boolean;
  animate: boolean;
  running: boolean;
};

export default function SystemScene({ system, activeNodes, dark, animate, running }: SceneProps) {
  const palette = usePalette(dark);
  const byId = useMemo(() => new Map(system.nodes.map((n) => [n.id, n])), [system]);
  const extent = useMemo(() => floorExtent(system), [system]);
  const active = new Set(activeNodes);
  const nodeState = (id: string) => (active.size === 0 ? "idle" : active.has(id) ? "active" : "dim");
  const edgeState = (e: SystemEdge) =>
    active.size === 0 ? "idle" : active.has(e.from) && active.has(e.to) ? "active" : "dim";

  return (
    <Canvas
      camera={{ position: [3.5, 10, 12], fov: 30 }}
      dpr={[1, 2]}
      frameloop={running ? "always" : "never"}
      gl={{ antialias: true, alpha: true }}
    >
      <ambientLight intensity={dark ? 0.6 : 0.85} />
      <hemisphereLight args={[dark ? "#c8d4e0" : "#ffffff", dark ? "#1a1a18" : "#d8d2c4", dark ? 0.5 : 0.6]} />
      <directionalLight position={[6, 12, 5]} intensity={dark ? 1.2 : 1.5} />
      <directionalLight position={[-8, 6, -4]} intensity={0.3} />

      <Rig animate={animate}>
        <ContactShadows
          position={[0, 0.045, 0]}
          opacity={dark ? 0.5 : 0.3}
          scale={30}
          blur={2.2}
          far={3}
          resolution={512}
        />
        <Floor extent={extent} palette={palette} />
        {system.zones?.map((z) => (
          <ZonePlate key={z.label} zone={z} palette={palette} />
        ))}
        {system.edges.map((e) => (
          <Edge
            key={`${e.from}-${e.to}`}
            edge={e}
            from={byId.get(e.from)!}
            to={byId.get(e.to)!}
            state={edgeState(e)}
            palette={palette}
            animate={animate}
          />
        ))}
        {system.nodes.map((n) => (
          <NodeMesh key={n.id} node={n} state={nodeState(n.id)} palette={palette} />
        ))}
      </Rig>
      <FitCamera extent={extent} />
    </Canvas>
  );
}
