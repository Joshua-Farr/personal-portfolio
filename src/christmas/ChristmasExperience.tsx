import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ExperienceAudio } from "./audio/ExperienceAudio";
import type { Gift } from "./config/gifts";
import { useChristmasChrome } from "./hooks/useChristmasChrome";
import { useDeviceMotion } from "./hooks/useDeviceMotion";
import { usePrefersReducedMotion } from "./hooks/usePrefersReducedMotion";
import { useWebGLSupport } from "./hooks/useWebGLSupport";
import { GiftScene } from "./scene/GiftScene";
import {
  canStartUnboxing,
  nextUnboxStage,
  type ExperiencePhase,
  type UnboxStage,
} from "./state/experienceMachine";
import { Confetti } from "./ui/Confetti";
import { CssGiftFallback } from "./ui/CssGiftFallback";
import { GiftReveal } from "./ui/GiftReveal";
import { HoldOpenButton } from "./ui/HoldOpenButton";
import { Snowfall } from "./ui/Snowfall";
import "./christmas.css";

export function ChristmasExperience({ gift }: { gift: Gift }) {
  useChristmasChrome(`A gift for ${gift.recipientName}`);

  const reducedMotion = usePrefersReducedMotion();
  const webgl = useWebGLSupport();
  const audio = useMemo(() => new ExperienceAudio(), []);
  const [phase, setPhase] = useState<ExperiencePhase>("INTRODUCTION");
  const [unboxStage, setUnboxStage] = useState<UnboxStage>("idle");
  const [shakeSignal, setShakeSignal] = useState(0);
  const [sceneKey, setSceneKey] = useState(0);
  const [confetti, setConfetti] = useState(false);
  const openingLock = useRef(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setPhase((current) => (current === "INTRODUCTION" ? "INTERACTION" : current));
    }, 1100);
    return () => window.clearTimeout(timer);
  }, [sceneKey]);

  useEffect(() => {
    return () => audio.dispose();
  }, [audio]);

  const startAmbientMusic = useCallback(() => {
    audio.unlock();
    void audio.playMusic();
  }, [audio]);

  const handleShake = useCallback(
    (intensity: number) => {
      if (phase !== "INTERACTION" && phase !== "INTRODUCTION") return;
      startAmbientMusic();
      setShakeSignal((value) => value + 1);
      audio.playSfx("rattle");
      if (intensity > 1.2) audio.playSfx("rattle");
    },
    [audio, phase, startAmbientMusic]
  );

  useDeviceMotion(handleShake);

  const handleMoved = useCallback(() => {
    if (phase === "INTRODUCTION") setPhase("INTERACTION");
    startAmbientMusic();
    audio.playSfx("rattle");
  }, [audio, phase, startAmbientMusic]);

  const handleOpen = useCallback(async () => {
    if (!canStartUnboxing(phase) || openingLock.current) return;
    openingLock.current = true;
    startAmbientMusic();

    if (reducedMotion || !webgl) {
      setPhase("REVEAL");
      setUnboxStage("done");
      setConfetti(true);
      audio.playSfx("reveal");
      audio.playSfx("celebrate");
      window.setTimeout(() => setPhase("COMPLETE"), 400);
      return;
    }

    setPhase("UNWRAPPING");
    setUnboxStage("anticipation");
  }, [audio, phase, reducedMotion, startAmbientMusic, webgl]);

  const handleStageComplete = useCallback(
    (stage: UnboxStage) => {
      if (stage === "bow") audio.playSfx("bow");
      if (stage === "ribbon") audio.playSfx("ribbon");
      if (stage === "lid") audio.playSfx("lid");

      const next = nextUnboxStage(stage);
      if (next === "done") {
        setUnboxStage("done");
        setPhase("REVEAL");
        setConfetti(true);
        audio.playSfx("reveal");
        audio.playSfx("celebrate");
        window.setTimeout(() => setPhase("COMPLETE"), 700);
        return;
      }
      setUnboxStage(next);
    },
    [audio]
  );

  const handleReplay = useCallback(() => {
    openingLock.current = false;
    setConfetti(false);
    setUnboxStage("idle");
    setPhase("INTRODUCTION");
    setSceneKey((value) => value + 1);
  }, []);

  const showReveal = phase === "REVEAL" || phase === "COMPLETE";
  const interactive = phase === "INTRODUCTION" || phase === "INTERACTION";

  return (
    <div className="cx-root" onPointerDown={startAmbientMusic}>
      <Snowfall reducedMotion={reducedMotion} />
      <Confetti active={confetti && !reducedMotion} />
      <div className="cx-glow" />

      <div className={`cx-stage${showReveal ? " cx-stage-hidden" : ""}`}>
        <div className="cx-copy">
          <p className="cx-kicker">Christmas 2026</p>
          <h1 className="cx-title">There's something special waiting for you...</h1>
          {interactive && <p className="cx-hint">Give your present a little shake!</p>}
        </div>

        <div className="cx-canvas-wrap">
          {webgl ? (
            <GiftScene
              key={sceneKey}
              recipientName={gift.recipientName}
              interactive={interactive}
              unboxStage={unboxStage}
              reducedMotion={reducedMotion}
              shakeSignal={shakeSignal}
              onStageComplete={handleStageComplete}
              onMoved={handleMoved}
            />
          ) : (
            <CssGiftFallback recipientName={gift.recipientName} opened={showReveal} />
          )}
        </div>

        <div className="cx-footer">
          {interactive && (
            <div className="cx-actions">
              <HoldOpenButton
                disabled={phase !== "INTERACTION"}
                onHoldStart={startAmbientMusic}
                onComplete={() => void handleOpen()}
              />
            </div>
          )}
        </div>
      </div>

      {showReveal && (
        <GiftReveal gift={gift} reducedMotion={reducedMotion} onReplay={handleReplay} />
      )}
    </div>
  );
}
