import { Component, Suspense, type ErrorInfo, type ReactNode } from 'react';
import { useGameStore } from './store';
import { t } from './copy';
import { getScene } from './registry';
import './scene.css';

/** Shown in the world when no scene module is registered yet, so unbuilt scenes never crash the app. */
function PlaceholderScene() {
  return (
    <>
      <color attach="background" args={['#0d131a']} />
      <ambientLight intensity={0.6} />
      <directionalLight position={[3, 5, 2]} intensity={1.2} />
      <mesh position={[0, 0.5, 0]} rotation={[0, 0.6, 0]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color="#efb65d" emissive="#efb65d" emissiveIntensity={0.25} />
      </mesh>
    </>
  );
}

/** 3D content of the active scene. Render this INSIDE the Canvas. */
export function SceneContent() {
  const id = useGameStore((s) => s.scene);
  const module = getScene(id);
  if (!module) return <PlaceholderScene />;
  const Scene = module.Scene;
  return (
    <Suspense fallback={null}>
      <Scene key={id} />
    </Suspense>
  );
}

/**
 * DOM overlay of the active scene (menus, buttons, captions). Render OUTSIDE the Canvas.
 * The layer itself ignores the pointer; overlay content must set `pointer-events: auto`
 * on whatever should be clickable.
 */
export function SceneOverlay() {
  const id = useGameStore((s) => s.scene);
  const module = getScene(id);
  const Overlay = module?.Overlay;
  const photo = useGameStore((s) => s.photoMode);
  return (
    <div className={`scene-overlay${photo ? ' is-hidden' : ''}`}>
      <Suspense fallback={null}>
        {Overlay ? (
          <Overlay key={id} />
        ) : !module ? (
          <div className="scene-placeholder" role="status">
            <strong>{t('ui.scene.placeholderTitle')}</strong>
            <span>{t('ui.scene.placeholderBody', { scene: id })}</span>
          </div>
        ) : null}
      </Suspense>
    </div>
  );
}

/** Full-screen black layer used by scene transitions. */
export function FadeLayer() {
  const black = useGameStore((s) => s.fadeBlack);
  return <div className={`fade-layer${black ? ' is-black' : ''}`} aria-hidden="true" />;
}

interface BoundaryProps {
  children: ReactNode;
  /** Changing this value clears a previous error (pass the active scene id). */
  resetKey: string;
}

/** If a scene throws, show a calm message instead of a blank page. Resets on scene change. */
export class SceneErrorBoundary extends Component<
  BoundaryProps,
  { failed: boolean; detail: string }
> {
  state = { failed: false, detail: '' };

  static getDerivedStateFromError(error: unknown) {
    const detail = error instanceof Error ? `${error.name}: ${error.message}` : String(error);
    return { failed: true, detail: detail.slice(0, 300) };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    console.error('[scene] crashed', error, info.componentStack);
  }

  componentDidUpdate(prev: BoundaryProps) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed)
      this.setState({ failed: false, detail: '' });
  }

  render() {
    if (this.state.failed) {
      return (
        <div className="scene-placeholder" role="alert">
          <strong>{t('ui.scene.errorTitle')}</strong>
          <span>{t('ui.scene.errorBody')}</span>
          <code className="scene-error-detail">{this.state.detail}</code>
          <button type="button" onClick={() => this.setState({ failed: false, detail: '' })}>
            {t('ui.scene.retry')}
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
