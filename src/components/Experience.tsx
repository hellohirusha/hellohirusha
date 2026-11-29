import { Canvas, useFrame, useLoader, useThree, type ThreeEvent } from '@react-three/fiber';
import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ErrorInfo,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  RefObject,
  TouchEvent as ReactTouchEvent,
} from 'react';
import { DoubleSide, SRGBColorSpace, TextureLoader, type Group } from 'three';
import { projects, type Project } from '../data/projects';
import './Experience.css';

type BoundaryProps = { children: ReactNode; onFailure: () => void };
class SceneBoundary extends Component<BoundaryProps, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(_error: Error, _info: ErrorInfo) {
    this.props.onFailure();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Motion = { x: number; y: number };
const previewProjects = projects.filter(
  (project): project is Project & { previewImage: string } =>
    Boolean(project.previewImage) &&
    (project as Project & { previewKind?: string }).previewKind === 'screenshot',
);
const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

function ProjectPlane({
  project,
  index,
  offset,
  reduce,
  onSelect,
  onHover,
}: {
  project: Project & { previewImage: string };
  index: number;
  offset: number;
  reduce: boolean;
  onSelect: (index: number) => void;
  onHover: (hover: boolean) => void;
}) {
  const group = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0, hovering: false });
  const invalidate = useThree((state) => state.invalidate);
  const gl = useThree((state) => state.gl);
  const sourceTexture = useLoader(TextureLoader, assetUrl(project.previewImage));
  const texture = useMemo(() => {
    const cropped = sourceTexture.clone();
    const image = sourceTexture.image as HTMLImageElement;
    const aspect = image.naturalWidth / image.naturalHeight;
    if (aspect > 1) {
      cropped.repeat.x = 1 / aspect;
      cropped.offset.x = (1 - cropped.repeat.x) / 2;
    } else {
      cropped.repeat.y = aspect;
      cropped.offset.y = (1 - cropped.repeat.y) / 2;
    }
    return cropped;
  }, [sourceTexture]);
  useEffect(() => {
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = gl.capabilities.getMaxAnisotropy();
    texture.needsUpdate = true;
    invalidate();
  }, [texture, gl, invalidate]);
  useEffect(() => () => texture.dispose(), [texture]);
  useEffect(() => {
    invalidate();
  }, [offset, invalidate]);

  const position =
    offset === 0
      ? [0, 0, 1.15]
      : offset === -1
        ? [-2.15, -0.98, -1.15]
        : offset === 1
          ? [2.15, 1.03, -1.15]
          : offset < 0
            ? [-2.5, 1.4, -2.7]
            : [2.5, -1.4, -2.7];
  const rotationY = offset === 0 ? 0 : Math.sign(offset) * -0.38;
  const rotationZ = offset === 0 ? 0 : Math.sign(offset) * 0.075;
  const scale = offset === 0 ? 1.35 : 0.9;
  const initial = useRef({
    position: [position[0], position[1], position[2]] as [number, number, number],
    rotation: [0, rotationY, rotationZ] as [number, number, number],
    scale,
  });
  useFrame((_state, delta) => {
    if (!group.current) return;
    const k = reduce ? 1 : 1 - Math.exp(-7 * Math.min(delta, 0.1));
    const activeHover = pointer.current.hovering && !reduce;
    const targetZ = position[2] + (activeHover ? 0.18 : 0);
    const targetRotationX = activeHover ? pointer.current.y * -0.07 : 0;
    const targetRotationY = rotationY + (activeHover ? pointer.current.x * 0.09 : 0);
    const targetScale = scale * (activeHover ? 1.025 : 1);
    group.current.position.x += (position[0] - group.current.position.x) * k;
    group.current.position.y += (position[1] - group.current.position.y) * k;
    group.current.position.z += (targetZ - group.current.position.z) * k;
    group.current.rotation.x += (targetRotationX - group.current.rotation.x) * k;
    group.current.rotation.y += (targetRotationY - group.current.rotation.y) * k;
    group.current.rotation.z += (rotationZ - group.current.rotation.z) * k;
    const nextScale = group.current.scale.x + (targetScale - group.current.scale.x) * k;
    group.current.scale.setScalar(nextScale);
    if (
      Math.abs(position[0] - group.current.position.x) +
        Math.abs(position[1] - group.current.position.y) +
        Math.abs(targetZ - group.current.position.z) +
        Math.abs(targetRotationX - group.current.rotation.x) +
        Math.abs(targetRotationY - group.current.rotation.y) +
        Math.abs(rotationZ - group.current.rotation.z) +
        Math.abs(targetScale - nextScale) >
      0.003
    )
      invalidate();
  });
  const choose = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect(index);
  };
  const hover = (event: ThreeEvent<PointerEvent>) => {
    if (event.pointerType !== 'mouse') return;
    event.stopPropagation();
    if (!pointer.current.hovering) onHover(true);
    pointer.current.hovering = true;
    if (event.uv) {
      pointer.current.x = (event.uv.x - 0.5) * 2;
      pointer.current.y = (event.uv.y - 0.5) * 2;
    }
    invalidate();
  };
  const leave = () => {
    pointer.current.hovering = false;
    pointer.current.x = 0;
    pointer.current.y = 0;
    onHover(false);
    invalidate();
  };
  return (
    <group
      ref={group}
      position={initial.current.position}
      rotation={initial.current.rotation}
      scale={initial.current.scale}
      onClick={choose}
      onPointerOver={hover}
      onPointerMove={hover}
      onPointerOut={leave}
    >
      <mesh>
        <planeGeometry args={[3.1, 3.1]} />
        <meshBasicMaterial map={texture} toneMapped={false} side={DoubleSide} />
      </mesh>
    </group>
  );
}

function ProjectScene({
  selected,
  reduce,
  motion,
  requestFrame,
  onSelect,
  onHover,
  onReady,
}: {
  selected: number;
  reduce: boolean;
  motion: RefObject<Motion>;
  requestFrame: RefObject<(() => void) | null>;
  onSelect: (index: number) => void;
  onHover: (hover: boolean) => void;
  onReady: () => void;
}) {
  const group = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    requestFrame.current = invalidate;
    return () => {
      requestFrame.current = null;
    };
  }, [invalidate, requestFrame]);
  useEffect(() => {
    onReady();
  }, [onReady]);
  useFrame((_state, delta) => {
    if (!group.current) return;
    const x = reduce ? 0 : motion.current.y * 0.09;
    const y = reduce ? 0 : motion.current.x * 0.12;
    const k = reduce ? 1 : 1 - Math.exp(-5 * Math.min(delta, 0.1));
    group.current.rotation.x += (x - group.current.rotation.x) * k;
    group.current.rotation.y += (y - group.current.rotation.y) * k;
    if (Math.abs(x - group.current.rotation.x) + Math.abs(y - group.current.rotation.y) > 0.001)
      invalidate();
  });
  return (
    <>
      <ambientLight intensity={1.6} />
      <directionalLight position={[-4, 7, 8]} intensity={2} />
      <group ref={group}>
        {previewProjects.map((project, index) => {
          let offset = index - selected;
          if (offset > previewProjects.length / 2) offset -= previewProjects.length;
          if (offset < -previewProjects.length / 2) offset += previewProjects.length;
          if (Math.abs(offset) > 2) return null;
          return (
            <ProjectPlane
              key={project.slug}
              project={project}
              index={index}
              offset={offset}
              reduce={reduce}
              onSelect={onSelect}
              onHover={onHover}
            />
          );
        })}
      </group>
    </>
  );
}

export default function Experience() {
  const [selected, setSelected] = useState(() =>
    Math.max(
      0,
      previewProjects.findIndex((project) => project.slug === 'forge'),
    ),
  );
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [hover, setHover] = useState(false);
  const [reduce, setReduce] = useState(false);
  const motion = useRef<Motion>({ x: 0, y: 0 });
  const requestFrame = useRef<(() => void) | null>(null);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const suppressSelectionUntil = useRef(0);
  const active = previewProjects[selected];
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduce(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  if (!active) return null;
  const move = (delta: number) =>
    setSelected((value) => (value + delta + previewProjects.length) % previewProjects.length);
  const fail = () => {
    setFailed(true);
    setReady(false);
    setHover(false);
  };
  function pointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (reduce || event.pointerType !== 'mouse') return;
    const bounds = event.currentTarget.getBoundingClientRect();
    motion.current = {
      x: ((event.clientX - bounds.left) / bounds.width - 0.5) * 2,
      y: ((event.clientY - bounds.top) / bounds.height - 0.5) * 2,
    };
    requestFrame.current?.();
  }
  function pointerLeave() {
    motion.current = { x: 0, y: 0 };
    setHover(false);
    requestFrame.current?.();
  }
  function handleTouchStart(event: ReactTouchEvent<HTMLDivElement>) {
    if (event.touches.length !== 1) {
      touchStart.current = null;
      return;
    }
    touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
  }
  function handleTouchEnd(event: ReactTouchEvent<HTMLDivElement>) {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start || event.changedTouches.length !== 1 || event.touches.length) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    if (Math.abs(dx) < 45 || Math.abs(dx) <= Math.abs(dy) * 1.25) return;
    suppressSelectionUntil.current = performance.now() + 400;
    move(dx < 0 ? 1 : -1);
  }
  return (
    <section className="project-explorer" aria-label="Selected project explorer">
      <div
        className={`project-explorer__stage${hover ? ' is-hovering' : ''}`}
        onPointerMove={pointerMove}
        onPointerLeave={pointerLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={() => {
          touchStart.current = null;
        }}
      >
        <div
          className={`project-explorer__fallback${ready ? ' is-hidden' : ''}`}
          aria-hidden="true"
        >
          <img src={assetUrl(active.previewImage)} alt="" />
        </div>
        {!failed && (
          <SceneBoundary onFailure={fail}>
            <Canvas
              className={`project-explorer__canvas${ready ? ' is-ready' : ''}`}
              camera={{ position: [0, 0, 9.6], fov: 30, near: 0.1, far: 50 }}
              dpr={[1, 2]}
              frameloop="demand"
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
              onCreated={({ gl }) => {
                gl.domElement.addEventListener('webglcontextlost', fail, { once: true });
              }}
              fallback={null}
              aria-hidden="true"
            >
              <Suspense fallback={null}>
                <ProjectScene
                  selected={selected}
                  reduce={reduce}
                  motion={motion}
                  requestFrame={requestFrame}
                  onSelect={(index) => {
                    if (performance.now() >= suppressSelectionUntil.current) setSelected(index);
                  }}
                  onHover={setHover}
                  onReady={() => setReady(true)}
                />
              </Suspense>
            </Canvas>
          </SceneBoundary>
        )}
      </div>
      <div className="project-explorer__info">
        <div className="project-explorer__heading">
          <div>
            <span className="project-explorer__category">
              {active.category} / {active.descriptor}
            </span>
            <h2>{active.title}</h2>
          </div>
          <div className="project-explorer__controls" role="group" aria-label="Choose a project">
            <button type="button" onClick={() => move(-1)} aria-label="Previous project">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 12H3m6-6-6 6 6 6" />
              </svg>
            </button>
            <button type="button" onClick={() => move(1)} aria-label="Next project">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M3 12h18m-6-6 6 6-6 6" />
              </svg>
            </button>
          </div>
        </div>
        <p>{active.description}</p>
        <a
          className="project-explorer__link"
          href={`${import.meta.env.BASE_URL}projects/${active.slug}/`}
        >
          Explore {active.title}
        </a>
      </div>
    </section>
  );
}
