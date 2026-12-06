import { Canvas, useFrame, extend } from "@react-three/fiber";
import { Effects } from "@react-three/drei";
import { UnrealBloomPass, ShaderPass, AfterimagePass } from "three-stdlib";
import { useMemo, useRef, Component, useState, type ReactNode } from "react";
import * as THREE from "three";

extend({ UnrealBloomPass, ShaderPass, AfterimagePass });

/*
 * AQUARIA — The Celestial Fluid Engine, as the Be-Sites hero.
 *
 * Adapted from the uploaded React Three Fiber demo
 * (aquaria___the_celestial_fluid_engine_1_h753.jsx, 2026-11-24) into an
 * embeddable component that fills its parent container. Only the runtime
 * path was ported: ParticleSwarm + bloom / afterimage / bg-composite /
 * vignette. The file's other ~10 shaders were dead code (never referenced
 * by App) and were left out, along with their module-level
 * window.innerWidth/innerHeight reads.
 *
 * Theme: particles sit on the site accent (oklch 0.84 0.15 196 -> hue
 * 196deg = 0.544) and the background is the theme near-black
 * (--background oklch(0.13 0 0)), not pure #000000.
 *
 * Fixes vs the upload (it would not have run as-is):
 * - `scales` / `opacities` were assigned every frame but never declared
 *   (ReferenceError in strict-mode ESM on the first frame). Declared.
 * - AfterimagePass stores damp only in uniforms: `<afterimagePass
 *   damp={...} />` set a dead property and left the default 0.96 trails.
 *   The damp value now goes through the constructor: args={[0.22]}.
 * - The MeshBasicMaterial `uniforms` check was dead code (that material
 *   has no uniforms) and is removed; the no-op setInfo/setPhysics/
 *   setEffects/annotate stubs and their call sites are removed.
 * - OrbitControls dropped: a hero must not hijack drag/scroll. The swarm
 *   animates on its own.
 *
 * Guard (ported from Scene3D.tsx, Nov 22 lesson): a decorative 3D scene
 * must NEVER take down the page. WebGL support is checked before the
 * Canvas mounts, and a local error boundary swaps in a static CSS aurora
 * if anything in the scene throws. No "Be" text anywhere — the fallback
 * is a plain cyan glow, not the old CSS 3D Be.
 */

const BG = "#1f1f1f"; // theme near-black (--background oklch(0.13 0 0))
const ACCENT_HUE = 0.544; // 196deg, the site accent
// Full-page spread: the swarm is a spherical shell, so on screen it reads
// as a centered blob with thin limbs — a narrow column, not a background.
// Stretching screen-x spreads the same 20k particles edge to edge and
// thins the bright core that was washing out centered text.
const SPREAD_X = 1.5;

const BgCompositeShader = {
  uniforms: {
    tDiffuse: { value: null },
    bgColor: { value: new THREE.Color(BG) },
  },
  vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec3 bgColor; varying vec2 vUv; void main() { vec4 texel = texture2D(tDiffuse, vUv); float alpha = clamp(max(texel.r, max(texel.g, texel.b)), 0.0, 1.0); gl_FragColor = vec4(texel.rgb + bgColor * (1.0 - alpha), 1.0); }`,
};

const CustomVignetteShader = {
  uniforms: {
    tDiffuse: { value: null },
    offset: { value: 1.0 },
    darkness: { value: 1.0 },
    color: { value: new THREE.Color(BG) },
  },
  vertexShader: `
        varying vec2 vUv;
        void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
        }
    `,
  fragmentShader: `
        uniform float offset;
        uniform float darkness;
        uniform vec3 color;
        uniform sampler2D tDiffuse;
        varying vec2 vUv;
        void main() {
            vec4 texel = texture2D( tDiffuse, vUv );
            vec2 uv = ( vUv - vec2( 0.5 ) ) * vec2( offset );
            float mixFactor = clamp(dot(uv, uv) * darkness, 0.0, 1.0);
            gl_FragColor = vec4( mix( texel.rgb, color, mixFactor ), texel.a );
        }
    `,
};

/* Low-discrepancy sequence for the full-frame field: even coverage across
   the viewport without clumps or a visible grid. */
function halton(index: number, base: number): number {
  let result = 0;
  let f = 1 / base;
  let i = index;
  while (i > 0) {
    result += f * (i % base);
    i = Math.floor(i / base);
    f /= base;
  }
  return result;
}

const ParticleSwarm = () => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = 20000;
  const speedMult = 1;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const pColor = useMemo(() => new THREE.Color(), []);
  const color = pColor; // Alias for user code compatibility
  // Write-only per-particle telemetry the original assigned but never
  // declared (crashed the upload on frame one). Kept so the sim code
  // below stays verbatim.
  const scales = useMemo(() => new Float32Array(count), [count]);
  const opacities = useMemo(() => new Float32Array(count), [count]);

  /* Start on a sphere around the camera (which sits inside the orb), so
     no particle begins close enough to fill the screen. */
  const positions = useMemo(() => {
    const pos: THREE.Vector3[] = [];
    for (let i = 0; i < count; i++) {
      const az = Math.random() * Math.PI * 2;
      const el = Math.asin(Math.random() * 2 - 1);
      const r = 70 + Math.random() * 35;
      pos.push(
        new THREE.Vector3(Math.cos(el) * Math.cos(az) * r, Math.sin(el) * r, Math.cos(el) * Math.sin(az) * r),
      );
    }
    return pos;
  }, [count]);

  /* Full-frame field seeds (x, y, z, phase in -1..1 / radians). Most
     particles live here so the background reaches the screen edges at
     any aspect ratio; the rest keep the original shell engine. */
  const fieldSeeds = useMemo(() => {
    const seeds = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      seeds[i * 4] = halton(i + 1, 2) * 2 - 1;
      seeds[i * 4 + 1] = halton(i + 1, 3) * 2 - 1;
      seeds[i * 4 + 2] = halton(i + 1, 5) * 2 - 1;
      seeds[i * 4 + 3] = halton(i + 1, 7) * Math.PI * 2;
    }
    return seeds;
  }, [count]);

  // Material & Geom
  const material = useMemo(() => new THREE.MeshBasicMaterial({ color: 0xffffff }), []);
  const geometry = useMemo(() => {
    const geo = new THREE.TetrahedronGeometry(0.25).clone();
    const W = Math.ceil(Math.sqrt(count));
    const H = W;
    const references = new Float32Array(count * 2);
    for (let i = 0; i < count; i++) {
      references[i * 2] = ((i % W) + 0.5) / W;
      references[i * 2 + 1] = (Math.floor(i / W) + 0.5) / H;
    }
    geo.setAttribute("reference", new THREE.InstancedBufferAttribute(references, 2));
    return geo;
  }, [count]);

  const PARAMS = useMemo(
    () => ({ radius: 109.55, rotation: 0.12, waves: 2.01, layers: 10.3, pulse: 0.58, density: 0.65 }),
    [],
  );
  const addControl = (id: keyof typeof PARAMS, _label: string, _min: number, _max: number, val: number) => {
    return PARAMS[id] !== undefined ? PARAMS[id] : val;
  };

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.getElapsedTime() * speedMult;

    const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
    const mouse3D = new THREE.Vector3();
    state.raycaster.setFromCamera(state.pointer, state.camera);
    state.raycaster.ray.intersectPlane(plane, mouse3D);
    const MOUSE_MODE: string = "none";
    const MOUSE_INFLUENCE = 2.5;

    /* The camera sits at the center of the orb (fov 80), so field
       particles are placed by view angle: azimuth/elevation ranges
       derived from the frustum fill the frame at any aspect. */
    const aspect = state.size.width / Math.max(1, state.size.height);
    const vFov = THREE.MathUtils.degToRad(80);
    const azMax = Math.atan(Math.tan(vFov / 2) * aspect);
    const elMax = vFov / 2;

    for (let i = 0; i < count; i++) {
      // Simulation: AQUARIA - The Celestial Fluid Engine
      const radius = addControl("radius", "Orbital Expansion", 25, 120, 72);
      const rotation = addControl("rotation", "Rotation Speed", 0.1, 5, 1.4);
      const waves = addControl("waves", "Fluid Distortion", 0, 3, 1.25);
      const layers = addControl("layers", "Orbital Layers", 2, 12, 7);
      const pulse = addControl("pulse", "Core Breathing", 0, 2, 0.8);
      const density = addControl("density", "Structural Density", 0.2, 2, 1.0);

      const golden = 2.399963229728653;
      const t = time * rotation;
      const u = (i + 0.5) / count;
      const theta = i * golden;
      const band = i % 7;
      const bandAngle = (band / 7) * Math.PI * 2;

      const phi = Math.acos(1.0 - 2.0 * u);
      const layer = Math.floor(u * layers);
      const layerPhase = layer * 0.72;

      const orbit = t * (0.7 + band * 0.045);
      const breathing = 1.0 + Math.sin(t * 0.65) * pulse * 0.07;

      const ring = radius * (0.48 + 0.52 * Math.sqrt(u));
      const spiral = theta + orbit + layerPhase;

      const fluid = Math.sin(theta * 2.5 + t) * Math.cos(phi * 5.0 - t * 0.8) * waves * 2.2;

      const ripple = Math.sin(theta * 4.0 - t * 1.3 + bandAngle) * Math.cos(u * 28.0 + t) * waves * 1.5;

      const shell = ring * breathing + fluid + ripple;

      const flatten = 0.48 + 0.12 * Math.sin(t * 0.35);
      const tilt = 0.24 * Math.sin(t * 0.3);

      const px = Math.sin(phi) * Math.cos(spiral) * shell;
      const py = Math.cos(phi) * shell * flatten;
      const pz = Math.sin(phi) * Math.sin(spiral) * shell;

      const x = px * Math.cos(tilt) - py * Math.sin(tilt);
      const y = px * Math.sin(tilt) + py * Math.cos(tilt);
      const z = pz;

      const filament = Math.sin(theta * 6.0 + t * 1.8) * 1.8;

      target.set(
        (x + Math.cos(spiral * 2.0) * filament) * SPREAD_X,
        y + Math.sin(spiral * 3.0 + t) * filament,
        z + Math.sin(phi * 4.0 - t) * filament,
      );

      const energy = Math.min(1.0, Math.abs(fluid + ripple) * 0.12 + 0.25);

      /* 65% of particles form the surrounding field; the rest keep the
         shell engine above. Field targets sit on a sphere around the
         camera, spread by view angle with a slow drift, so the orb
         surrounds the viewer and coverage holds edge to edge. */
      const isField = i % 20 < 13;
      if (isField) {
        const sx = fieldSeeds[i * 4]!;
        const sy = fieldSeeds[i * 4 + 1]!;
        const sz = fieldSeeds[i * 4 + 2]!;
        const phase = fieldSeeds[i * 4 + 3]!;
        const az = sx * azMax * 1.05 + Math.sin(t * 0.5 + phase) * 0.035;
        const el = sy * elMax * 1.05 + Math.cos(t * 0.4 + phase) * 0.025;
        const r = 82 + (sz + 1) * 13 + Math.sin(t * 0.3 + phase) * 3;
        const cosEl = Math.cos(el);
        target.set(Math.sin(az) * cosEl * r, Math.sin(el) * r, -Math.cos(az) * cosEl * r);
      }

      // Theme-aligned hue: site accent 196deg (0.544), narrow band so the
      // swarm stays cyan instead of drifting green/blue. Field particles
      // sit dimmer than the shell so text stays readable over them.
      const hue = ACCENT_HUE - 0.014 + energy * 0.03 + 0.01 * Math.sin(t * 0.4 + u * 8.0);
      const saturation = isField ? 0.42 + energy * 0.2 : 0.48 + energy * 0.25;
      const lightness = isField ? 0.44 + energy * 0.14 : 0.58 + energy * 0.16;

      color.setHSL(hue, saturation, lightness);

      scales[i] = 0.65 + energy * 1.15 + Math.abs(Math.sin(t + theta)) * 0.3;
      opacities[i] = 0.55 + energy * 0.4;
      void density;

      if (MOUSE_MODE !== "none") {
        const d = target.distanceTo(mouse3D);
        if (d < MOUSE_INFLUENCE * 10) {
          const dir = target.clone().sub(mouse3D).normalize();
          if (MOUSE_MODE === "attract") target.sub(dir.multiplyScalar((MOUSE_INFLUENCE * 10 - d) * 0.05));
          else if (MOUSE_MODE === "repel") target.add(dir.multiplyScalar((MOUSE_INFLUENCE * 10 - d) * 0.05));
          else if (MOUSE_MODE === "vortex") {
            const tangent = new THREE.Vector3(-dir.y, dir.x, 0);
            target.add(tangent.multiplyScalar((MOUSE_INFLUENCE * 10 - d) * 0.05));
          }
        }
      }

      const pos = positions[i]!;
      pos.lerp(target, 0.1);
      dummy.position.copy(pos);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
      meshRef.current.setColorAt(i, pColor);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return <instancedMesh ref={meshRef} args={[geometry, material, count]} />;
};

function AquariaScene() {
  return (
    <Canvas dpr={[1, 1.75]} camera={{ position: [0, 0, 0], fov: 80 }}>
      <ParticleSwarm />
      <Effects disableGamma>
        <unrealBloomPass threshold={0.4} strength={0.45} radius={0.3} />
        <afterimagePass args={[0.22]} />
        <shaderPass args={[BgCompositeShader]} />
        <shaderPass
          args={[CustomVignetteShader]}
          uniforms-darkness-value={0.38}
          uniforms-offset-value={1}
          uniforms-color-value={new THREE.Color(BG)}
        />
      </Effects>
    </Canvas>
  );
}

/*
 * Guard, ported from Scene3D.tsx (Nov 22 lesson): the 3D hero used to
 * take down the whole page when WebGL was unavailable — react-three-fiber
 * threw during render, the error bubbled to the root error boundary, and
 * visitors saw "This page didn't load" instead of the site. WebGL support
 * is checked before the Canvas mounts, and a local error boundary swaps
 * in a static fallback if anything in the scene throws.
 */
function webglAvailable(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(
      c.getContext("webgl2") ||
      c.getContext("webgl") ||
      c.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

class SceneErrorBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  override state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch(error: Error) {
    console.error("Aquaria scene failed, showing static fallback:", error);
  }
  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

/* Static fallback: a soft cyan aurora on the theme near-black. No text,
   no "Be". Shown when WebGL is unavailable or the scene throws. */
function AquariaFallback() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{
        background: `radial-gradient(ellipse 60% 50% at 50% 45%, rgba(0, 210, 224, 0.22), transparent 70%), radial-gradient(ellipse 40% 35% at 65% 60%, rgba(0, 180, 200, 0.14), transparent 70%), ${BG}`,
      }}
    />
  );
}

export function SafeAquaria() {
  // ClientOnly in the route guarantees `window`/`document` exist here.
  const [supported] = useState(() => webglAvailable());
  return (
    <div aria-hidden className="absolute inset-0" style={{ background: BG }}>
      {supported ? (
        <SceneErrorBoundary fallback={<AquariaFallback />}>
          <AquariaScene />
        </SceneErrorBoundary>
      ) : (
        <AquariaFallback />
      )}
    </div>
  );
}
