import { Canvas, useFrame, useLoader, useThree } from '@react-three/fiber';
import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import type {
  ErrorInfo,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  RefObject,
} from 'react';
import { DoubleSide, SRGBColorSpace, TextureLoader, type Group } from 'three';
import type { Project } from '../data/projects';
import './StackExplorer.css';

type BoundaryProps = { children: ReactNode; onFailure: () => void };
class PreviewBoundary extends Component<BoundaryProps, { failed: boolean }> {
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

type Angles = { x: number; y: number };
const INITIAL: Angles = { x: -0.1, y: -0.28 };
const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path.replace(/^\/+/, '')}`;

function PreviewPlane({
  imagePath,
  angles,
  reduce,
  requestFrame,
  onReady,
}: {
  imagePath: string;
  angles: RefObject<Angles>;
  reduce: boolean;
  requestFrame: RefObject<(() => void) | null>;
  onReady: () => void;
}) {
  const group = useRef<Group>(null);
  const invalidate = useThree((state) => state.invalidate);
  const gl = useThree((state) => state.gl);
  const sourceTexture = useLoader(TextureLoader, assetUrl(imagePath));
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
    requestFrame.current = invalidate;
    onReady();
    return () => {
      requestFrame.current = null;
    };
  }, [invalidate, requestFrame, onReady]);
  useFrame((_state, delta) => {
    if (!group.current) return;
    const k = reduce ? 1 : 1 - Math.exp(-8 * Math.min(delta, 0.1));
    group.current.rotation.x += (angles.current.x - group.current.rotation.x) * k;
    group.current.rotation.y += (angles.current.y - group.current.rotation.y) * k;
    if (
      Math.abs(angles.current.x - group.current.rotation.x) +
        Math.abs(angles.current.y - group.current.rotation.y) >
      0.002
    )
      invalidate();
  });
  return (
    <group ref={group} rotation={[INITIAL.x, INITIAL.y, 0]}>
      <mesh>
        <planeGeometry args={[3.65, 3.65]} />
        <meshBasicMaterial map={texture} toneMapped={false} side={DoubleSide} />
      </mesh>
    </group>
  );
}

export default function StackExplorer({ project }: { project: Project }) {
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [reduce, setReduce] = useState(false);
  const [dragging, setDragging] = useState(false);
  const drag = useRef<{ x: number; y: number; id: number } | null>(null);
  const angles = useRef<Angles>({ ...INITIAL });
  const requestFrame = useRef<(() => void) | null>(null);

  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduce(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  if (
    !project.previewImage ||
    (project as Project & { previewKind?: string }).previewKind !== 'screenshot'
  )
    return null;
  const fail = () => {
    setFailed(true);
    setReady(false);
    setDragging(false);
  };
  function pointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (!ready || event.button !== 0) return;
    drag.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragging(true);
  }
  function pointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!drag.current || drag.current.id !== event.pointerId) return;
    angles.current.y += (event.clientX - drag.current.x) * 0.008;
    angles.current.x = Math.max(
      -0.65,
      Math.min(0.65, angles.current.x + (event.clientY - drag.current.y) * 0.006),
    );
    drag.current.x = event.clientX;
    drag.current.y = event.clientY;
    requestFrame.current?.();
  }
  function pointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    if (drag.current?.id !== event.pointerId) return;
    drag.current = null;
    setDragging(false);
    if (event.currentTarget.hasPointerCapture(event.pointerId))
      event.currentTarget.releasePointerCapture(event.pointerId);
  }
  function onPreviewKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (!ready) return;
    switch (event.key) {
      case 'ArrowLeft':
        angles.current.y -= 0.3;
        break;
      case 'ArrowRight':
        angles.current.y += 0.3;
        break;
      case 'ArrowUp':
        angles.current.x = Math.max(-0.65, angles.current.x - 0.2);
        break;
      case 'ArrowDown':
        angles.current.x = Math.min(0.65, angles.current.x + 0.2);
        break;
      case 'Home':
        angles.current = { ...INITIAL };
        break;
      default:
        return;
    }
    event.preventDefault();
    requestFrame.current?.();
  }

  return (
    <div className="stack-explorer">
      <div
        className={`stack-explorer__stage${dragging ? ' is-dragging' : ''}`}
        tabIndex={ready ? 0 : undefined}
        role={ready ? 'img' : undefined}
        aria-label={
          ready
            ? `${project.title} interactive preview. Use arrow keys to rotate and Home to reset.`
            : undefined
        }
        onKeyDown={onPreviewKeyDown}
        onPointerDown={pointerDown}
        onPointerMove={pointerMove}
        onPointerUp={pointerEnd}
        onPointerCancel={pointerEnd}
      >
        <img
          className={`stack-explorer__fallback${ready ? ' is-hidden' : ''}`}
          src={assetUrl(project.previewImage)}
          alt={`Screenshot of ${project.title}`}
        />
        {!failed && (
          <PreviewBoundary onFailure={fail}>
            <Canvas
              className={`stack-explorer__canvas${ready ? ' is-ready' : ''}`}
              camera={{ position: [0, 0, 6.2], fov: 36, near: 0.1, far: 50 }}
              dpr={[1, 2]}
              frameloop="demand"
              gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
              onCreated={({ gl }) => {
                gl.domElement.addEventListener('webglcontextlost', fail, { once: true });
              }}
              fallback={null}
              aria-hidden="true"
            >
              <ambientLight intensity={1.5} />
              <directionalLight position={[-4, 7, 8]} intensity={2} />
              <Suspense fallback={null}>
                <PreviewPlane
                  imagePath={project.previewImage}
                  angles={angles}
                  reduce={reduce}
                  requestFrame={requestFrame}
                  onReady={() => setReady(true)}
                />
              </Suspense>
            </Canvas>
          </PreviewBoundary>
        )}
      </div>
    </div>
  );
}
