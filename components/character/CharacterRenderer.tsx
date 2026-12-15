"use client";

import {
  Component,
  useEffect,
  useMemo,
  useRef,
  type ErrorInfo,
  type ReactNode,
} from "react";
import * as THREE from "three";
import { useAnimations, useGLTF } from "@react-three/drei";
import { SkeletonUtils } from "three-stdlib";

type Props = {
  modelPath: string;
  modelScale: number;
  modelRotationY: number;
  moving: boolean;
};

function LoadedCharacter({
  modelPath,
  modelScale,
  modelRotationY,
  moving,
}: Props) {
  const gltf = useGLTF(modelPath);
  const model = useMemo(
    () => SkeletonUtils.clone(gltf.scene),
    [gltf.scene],
  );
  const { actions, names } = useAnimations(gltf.animations, model);
  const activeAction = useRef<THREE.AnimationAction | null>(null);
  const bounds = useMemo(
    () => new THREE.Box3().setFromObject(model),
    [model],
  );
  const modelHeight = bounds.getSize(new THREE.Vector3()).y;
  const normalizedScale =
    modelHeight > 0 ? modelScale / modelHeight : 1;
  const groundOffset = -bounds.min.y * normalizedScale;
  const idleName = names.find((name) => /idle/i.test(name)) ?? names[0];
  const movementName =
    names.find((name) => /run|walk|move/i.test(name)) ?? idleName;

  useEffect(() => {
    model.traverse((object) => {
      if (object instanceof THREE.Mesh) {
        object.castShadow = true;
        object.receiveShadow = true;
      }
    });
  }, [model]);

  useEffect(() => {
    const nextActionName = moving ? movementName : idleName;
    const nextAction = nextActionName ? actions[nextActionName] : undefined;
    if (!nextAction || activeAction.current === nextAction) return;

    nextAction.reset().play();
    if (activeAction.current) {
      nextAction.crossFadeFrom(activeAction.current, 0.2, true);
    } else {
      nextAction.fadeIn(0.2);
    }
    activeAction.current = nextAction;

    return () => {
      nextAction.fadeOut(0.15);
    };
  }, [actions, idleName, movementName, moving]);

  return (
    <group rotation={[0, modelRotationY, 0]}>
      <group position={[0, groundOffset, 0]} scale={normalizedScale}>
        <primitive object={model} />
      </group>
    </group>
  );
}

type BoundaryProps = {
  children: ReactNode;
  fallback: ReactNode;
  resetKey: string;
  onError?: (error: Error) => void;
};

type BoundaryState = {
  hasError: boolean;
  resetKey: string;
};

export class CharacterModelBoundary extends Component<
  BoundaryProps,
  BoundaryState
> {
  constructor(props: BoundaryProps) {
    super(props);
    this.state = { hasError: false, resetKey: props.resetKey };
  }

  static getDerivedStateFromProps(
    props: BoundaryProps,
    state: BoundaryState,
  ): Partial<BoundaryState> | null {
    if (props.resetKey === state.resetKey) return null;
    return { hasError: false, resetKey: props.resetKey };
  }

  static getDerivedStateFromError(): Partial<BoundaryState> {
    return { hasError: true };
  }

  componentDidCatch(error: Error, _info: ErrorInfo) {
    this.props.onError?.(error);
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

export default function CharacterRenderer(props: Props) {
  return <LoadedCharacter {...props} />;
}
