import { ContactShadows } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense } from "react";
import type { UnboxStage } from "../state/experienceMachine";
import { GiftBox } from "./GiftBox";

function CameraAim() {
  useFrame(({ camera }) => {
    camera.lookAt(0, 0.02, 0);
  });
  return null;
}

type GiftSceneProps = {
  recipientName: string;
  interactive: boolean;
  unboxStage: UnboxStage;
  reducedMotion: boolean;
  shakeSignal: number;
  onStageComplete: (stage: UnboxStage) => void;
  onMoved: () => void;
};

export function GiftScene({
  recipientName,
  interactive,
  unboxStage,
  reducedMotion,
  shakeSignal,
  onStageComplete,
  onMoved,
}: GiftSceneProps) {
  return (
    <Canvas
      shadows
      dpr={[1, 1.6]}
      camera={{ position: [1.65, 0.52, 5.35], fov: 36 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl, camera }) => {
        gl.setClearColor(0x000000, 0);
        camera.lookAt(0, 0.02, 0);
      }}
    >
      <CameraAim />
      <ambientLight intensity={0.72} color="#f6e7c8" />
      <hemisphereLight args={["#ffe9c2", "#163226", 0.55]} />
      <directionalLight
        castShadow
        position={[3.4, 5.6, 3.2]}
        intensity={2.15}
        color="#ffe6b8"
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <directionalLight position={[-3.2, 2.4, 1.4]} intensity={0.7} color="#d7efe4" />
      <spotLight position={[0.4, 4.6, 2.2]} angle={0.55} intensity={0.85} color="#fff1cf" />
      <Suspense fallback={null}>
        <GiftBox
          recipientName={recipientName}
          interactive={interactive}
          unboxStage={unboxStage}
          reducedMotion={reducedMotion}
          shakeSignal={shakeSignal}
          onStageComplete={onStageComplete}
          onMoved={onMoved}
        />
        <ContactShadows position={[0, -0.62, 0]} opacity={0.45} scale={8} blur={2.4} far={2.4} />
      </Suspense>
    </Canvas>
  );
}
