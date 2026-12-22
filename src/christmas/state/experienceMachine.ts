export type ExperiencePhase =
  | "INTRODUCTION"
  | "INTERACTION"
  | "UNWRAPPING"
  | "REVEAL"
  | "COMPLETE";

export type UnboxStage =
  | "idle"
  | "anticipation"
  | "bow"
  | "ribbon"
  | "lid"
  | "glow"
  | "done";

export const UNBOX_STAGE_ORDER: UnboxStage[] = [
  "anticipation",
  "bow",
  "ribbon",
  "lid",
  "glow",
];

export const UNBOX_STAGE_DURATION: Record<Exclude<UnboxStage, "idle" | "done">, number> = {
  anticipation: 0.95,
  bow: 1.05,
  ribbon: 1.2,
  lid: 1.45,
  glow: 1.15,
};

export function nextUnboxStage(stage: UnboxStage): UnboxStage {
  const index = UNBOX_STAGE_ORDER.indexOf(stage);
  if (index === -1) return "anticipation";
  return UNBOX_STAGE_ORDER[index + 1] ?? "done";
}

export function canStartUnboxing(phase: ExperiencePhase): boolean {
  return phase === "INTERACTION";
}
