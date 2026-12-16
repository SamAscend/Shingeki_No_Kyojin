"use client";

import { useEffect, useState } from "react";

import type { TransformationEffect } from "../../systems/CharacterProfiles";

export type TransformationTrigger = {
  id: number;
  effect: TransformationEffect;
};

export default function TransformationOverlay({
  trigger,
}: {
  trigger: TransformationTrigger | null;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!trigger) return;

    setVisible(true);
    const timeout = window.setTimeout(
      () => setVisible(false),
      trigger.effect === "shockwave" ? 1400 : 850,
    );
    return () => window.clearTimeout(timeout);
  }, [trigger]);

  if (!visible || !trigger) return null;

  return (
    <div
      key={trigger.id}
      className={`transformation-overlay effect-${trigger.effect}`}
      aria-hidden="true"
    >
      <svg className="transformation-lightning" viewBox="0 0 100 100" preserveAspectRatio="none">
        <path d="M24 0 18 18 25 20 12 42 21 38 16 60 29 35 22 37 31 16 25 17Z" />
        <path d="M75 0 69 22 77 19 67 43 78 35 72 58 86 31 79 34 85 12 79 15Z" />
      </svg>
      <span className="transformation-shockwave" />
      <span className="transformation-smoke" />
    </div>
  );
}
