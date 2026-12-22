import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import {
  Group,
  MathUtils,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  PointLight,
} from "three";
import type { UnboxStage } from "../state/experienceMachine";
import { UNBOX_STAGE_DURATION } from "../state/experienceMachine";
import { createRibbonTexture, createTagTexture, createWrappingTexture } from "./textures";

type GiftBoxProps = {
  recipientName: string;
  interactive: boolean;
  unboxStage: UnboxStage;
  reducedMotion: boolean;
  shakeSignal: number;
  onStageComplete: (stage: UnboxStage) => void;
  onMoved: () => void;
};

const BOX = { w: 1.52, h: 1.02, d: 1.52 };
const LID_H = 0.2;

function easeInOut(t: number) {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

function easeOut(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

export function GiftBox({
  recipientName,
  interactive,
  unboxStage,
  reducedMotion,
  shakeSignal,
  onStageComplete,
  onMoved,
}: GiftBoxProps) {
  const root = useRef<Group>(null);
  const lid = useRef<Group>(null);
  const bow = useRef<Group>(null);
  const ribbon = useRef<Group>(null);
  const innerLight = useRef<PointLight>(null);
  const sparkles = useRef<Group>(null);
  const dragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0 });
  const velocity = useRef({ x: 0, y: 0 });
  const stageProgress = useRef(0);
  const completedStage = useRef<UnboxStage | null>(null);
  const shakeEnergy = useRef(0);
  const lastShakeSignal = useRef(shakeSignal);
  const idleTime = useRef(0);

  const wrapping = useMemo(() => createWrappingTexture(), []);
  const ribbonMap = useMemo(() => createRibbonTexture(), []);
  const tagMap = useMemo(() => createTagTexture(recipientName, "Josh"), [recipientName]);

  const wrapMaterial = useMemo(
    () =>
      new MeshStandardMaterial({
        map: wrapping,
        color: "#2f8a58",
        roughness: 0.42,
        metalness: 0.06,
      }),
    [wrapping]
  );

  const ribbonMaterial = useMemo(
    () =>
      new MeshPhysicalMaterial({
        map: ribbonMap,
        color: "#e6cc8a",
        roughness: 0.28,
        metalness: 0.42,
        clearcoat: 0.7,
        clearcoatRoughness: 0.25,
      }),
    [ribbonMap]
  );

  useEffect(() => {
    return () => {
      wrapping.dispose();
      ribbonMap.dispose();
      tagMap.dispose();
      wrapMaterial.dispose();
      ribbonMaterial.dispose();
    };
  }, [ribbonMap, ribbonMaterial, tagMap, wrapMaterial, wrapping]);

  useEffect(() => {
    stageProgress.current = 0;
    completedStage.current = null;
  }, [unboxStage]);

  useEffect(() => {
    if (shakeSignal !== lastShakeSignal.current) {
      lastShakeSignal.current = shakeSignal;
      shakeEnergy.current = 1.7;
      velocity.current.x += (Math.random() - 0.5) * 0.18;
      velocity.current.y += (Math.random() - 0.5) * 0.12;
    }
  }, [shakeSignal]);

  useFrame((state, delta) => {
    const group = root.current;
    if (!group) return;

    idleTime.current += delta;
    const opening = unboxStage !== "idle";

    if (shakeEnergy.current > 0) {
      shakeEnergy.current = Math.max(0, shakeEnergy.current - delta * 1.15);
      group.rotation.x += Math.sin(idleTime.current * 34) * 0.1 * shakeEnergy.current;
      group.rotation.y += Math.cos(idleTime.current * 21) * 0.08 * shakeEnergy.current;
      group.rotation.z += Math.sin(idleTime.current * 29) * 0.12 * shakeEnergy.current;
      group.position.y = Math.abs(Math.sin(idleTime.current * 22)) * 0.14 * shakeEnergy.current;
    }

    if (!opening && interactive) {
      if (!dragging.current) {
        group.rotation.y += velocity.current.x;
        group.rotation.x += velocity.current.y;
        velocity.current.x *= 0.965;
        velocity.current.y *= 0.955;
        group.rotation.z = MathUtils.lerp(group.rotation.z, 0, 0.04);
        if (shakeEnergy.current <= 0) {
          group.position.y = reducedMotion ? 0 : Math.sin(idleTime.current * 1.15) * 0.055;
        }
        const settled =
          Math.abs(velocity.current.x) < 0.0015 && Math.abs(velocity.current.y) < 0.0015;
        if (!reducedMotion && settled && shakeEnergy.current <= 0) {
          group.rotation.y += delta * 0.16;
        }
      }
    }

    if (opening) {
      group.rotation.x = MathUtils.lerp(group.rotation.x, 0.08, 0.08);
      group.rotation.y = MathUtils.lerp(group.rotation.y, 0.2, 0.08);
      group.rotation.z = MathUtils.lerp(group.rotation.z, 0, 0.1);
    }

    if (unboxStage !== "idle" && unboxStage !== "done") {
      const duration = reducedMotion ? 0.2 : UNBOX_STAGE_DURATION[unboxStage];
      stageProgress.current = Math.min(1, stageProgress.current + delta / duration);
      const t = easeInOut(stageProgress.current);

      if (unboxStage === "anticipation") {
        group.position.y = Math.sin(t * Math.PI) * 0.12;
          state.camera.position.z = MathUtils.lerp(state.camera.position.z, 4.35, 0.06);
      }

      if (unboxStage === "bow" && bow.current) {
        bow.current.position.y = 0.78 + t * 0.55;
        bow.current.position.x = t * 0.85;
        bow.current.rotation.z = t * 0.9;
        bow.current.rotation.y = t * 0.6;
        bow.current.scale.setScalar(1 - t * 0.15);
      }

      if (unboxStage === "ribbon" && ribbon.current) {
        ribbon.current.children.forEach((child, index) => {
          const direction = index % 2 === 0 ? 1 : -1;
          child.position.x += direction * delta * 0.55 * (0.4 + t);
          child.position.y += delta * 0.25;
          child.rotation.z += direction * delta * 0.8;
          child.scale.setScalar(Math.max(0.05, 1 - t * 0.7));
        });
        ribbon.current.position.y = t * 0.2;
      }

      if (unboxStage === "lid" && lid.current) {
        lid.current.position.y = 0.61 + easeOut(t) * 1.35;
        lid.current.position.x = easeOut(t) * 0.9;
        lid.current.rotation.z = easeOut(t) * 0.45;
        lid.current.rotation.x = easeOut(t) * -0.18;
      }

      if (unboxStage === "glow") {
        if (innerLight.current) {
          innerLight.current.intensity = 0.4 + t * 3.4;
        }
        if (sparkles.current) {
          sparkles.current.visible = true;
          sparkles.current.rotation.y += delta * 0.8;
          sparkles.current.children.forEach((child, index) => {
            child.position.y = 0.15 + ((idleTime.current * 0.4 + index * 0.12) % 0.9);
          });
        }
        state.camera.position.z = MathUtils.lerp(state.camera.position.z, 4.15, 0.05);
      }

      if (stageProgress.current >= 1 && completedStage.current !== unboxStage) {
        completedStage.current = unboxStage;
        onStageComplete(unboxStage);
      }
    } else if (unboxStage === "idle") {
      state.camera.position.z = MathUtils.lerp(state.camera.position.z, 5.35, 0.05);
      if (innerLight.current) innerLight.current.intensity = 0;
      if (sparkles.current) sparkles.current.visible = false;
    }
  });

  const ribbonStrip = (
    args: [number, number, number],
    position: [number, number, number]
  ) => (
    <mesh position={position} castShadow material={ribbonMaterial}>
      <boxGeometry args={args} />
    </mesh>
  );

  return (
    <group
      ref={root}
      rotation={[0.12, 0.35, 0]}
      onPointerDown={(event) => {
        if (!interactive) return;
        event.stopPropagation();
        dragging.current = true;
        lastPointer.current = { x: event.clientX, y: event.clientY };
        const target = event.nativeEvent.target;
        if (target instanceof HTMLElement) {
          target.setPointerCapture(event.pointerId);
        }
      }}
      onPointerMove={(event) => {
        if (!dragging.current || !interactive || !root.current) return;
        const dx = event.clientX - lastPointer.current.x;
        const dy = event.clientY - lastPointer.current.y;
        lastPointer.current = { x: event.clientX, y: event.clientY };
        root.current.rotation.y += dx * 0.016;
        root.current.rotation.x += dy * 0.014;
        velocity.current = { x: dx * 0.007, y: dy * 0.006 };
        if (Math.abs(dx) + Math.abs(dy) > 2) onMoved();
      }}
      onPointerUp={() => {
        dragging.current = false;
      }}
      onPointerCancel={() => {
        dragging.current = false;
      }}
    >
      <mesh castShadow receiveShadow material={wrapMaterial} position={[0, -BOX.h / 2 + 0.04, 0]}>
        <boxGeometry args={[BOX.w, 0.08, BOX.d]} />
      </mesh>
      <mesh castShadow receiveShadow material={wrapMaterial} position={[0, 0, BOX.d / 2 - 0.04]}>
        <boxGeometry args={[BOX.w, BOX.h, 0.08]} />
      </mesh>
      <mesh castShadow receiveShadow material={wrapMaterial} position={[0, 0, -BOX.d / 2 + 0.04]}>
        <boxGeometry args={[BOX.w, BOX.h, 0.08]} />
      </mesh>
      <mesh castShadow receiveShadow material={wrapMaterial} position={[BOX.w / 2 - 0.04, 0, 0]}>
        <boxGeometry args={[0.08, BOX.h, BOX.d - 0.08]} />
      </mesh>
      <mesh castShadow receiveShadow material={wrapMaterial} position={[-BOX.w / 2 + 0.04, 0, 0]}>
        <boxGeometry args={[0.08, BOX.h, BOX.d - 0.08]} />
      </mesh>
      <mesh position={[0, -0.08, 0]}>
        <boxGeometry args={[BOX.w - 0.18, 0.04, BOX.d - 0.18]} />
        <meshStandardMaterial color="#f0ddb0" roughness={0.55} metalness={0.15} />
      </mesh>

      <group ref={lid} position={[0, 0.61, 0]}>
        <mesh castShadow material={wrapMaterial}>
          <boxGeometry args={[BOX.w + 0.08, LID_H, BOX.d + 0.08]} />
        </mesh>
      </group>

      <group ref={ribbon}>
        {ribbonStrip([0.18, BOX.h + 0.04, BOX.d + 0.06], [0, 0, 0])}
        {ribbonStrip([BOX.w + 0.06, BOX.h + 0.04, 0.18], [0, 0, 0])}
        {ribbonStrip([0.18, 0.05, BOX.d + 0.12], [0, 0.735, 0])}
        {ribbonStrip([BOX.w + 0.12, 0.05, 0.18], [0, 0.735, 0])}
      </group>

      <group ref={bow} position={[0, 0.84, 0]}>
        <mesh castShadow material={ribbonMaterial} rotation={[0.35, 0.2, 0.85]} position={[-0.2, 0.04, 0.02]}>
          <torusGeometry args={[0.2, 0.055, 12, 24]} />
        </mesh>
        <mesh castShadow material={ribbonMaterial} rotation={[0.35, -0.2, -0.85]} position={[0.2, 0.04, 0.02]}>
          <torusGeometry args={[0.2, 0.055, 12, 24]} />
        </mesh>
        <mesh castShadow material={ribbonMaterial}>
          <sphereGeometry args={[0.085, 16, 16]} />
        </mesh>
        <mesh castShadow material={ribbonMaterial} position={[-0.2, -0.16, 0.1]} rotation={[0.15, 0.1, 0.55]}>
          <boxGeometry args={[0.09, 0.34, 0.035]} />
        </mesh>
        <mesh castShadow material={ribbonMaterial} position={[0.2, -0.16, 0.1]} rotation={[0.15, -0.1, -0.55]}>
          <boxGeometry args={[0.09, 0.34, 0.035]} />
        </mesh>
      </group>

      <mesh position={[0.28, 0.02, 0.775]} rotation={[0, 0, -0.08]} castShadow>
        <planeGeometry args={[0.64, 0.4]} />
        <meshStandardMaterial map={tagMap} roughness={0.65} />
      </mesh>
      <mesh position={[0.28, 0.26, 0.775]}>
        <cylinderGeometry args={[0.01, 0.01, 0.14, 8]} />
        <meshStandardMaterial color="#d4bc7d" metalness={0.6} roughness={0.3} />
      </mesh>

      <pointLight ref={innerLight} position={[0, 0.2, 0]} color="#ffd889" intensity={0} distance={3.2} />

      <group ref={sparkles} visible={false}>
        {Array.from({ length: 14 }).map((_, index) => (
          <mesh
            key={index}
            position={[
              Math.sin(index * 1.7) * 0.28,
              0.2,
              Math.cos(index * 1.3) * 0.28,
            ]}
          >
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshBasicMaterial color={index % 2 ? "#ffe7a8" : "#fff6dc"} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
