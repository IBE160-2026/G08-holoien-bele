"use client";

import { useSyncExternalStore } from "react";

const preference = "readback.evidence-sound";
const changed = "readback:sound-changed";

export function evidenceSoundEnabled() {
  return localStorage.getItem(preference) !== "off";
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(changed, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(changed, onChange);
  };
}

export function useEvidenceSound() {
  return useSyncExternalStore<boolean | null>(subscribe, evidenceSoundEnabled, () => null);
}

export function EvidenceSound() {
  const enabled = useEvidenceSound();
  return <button type="button" disabled={enabled === null} aria-pressed={enabled ?? undefined} onClick={() => {
    localStorage.setItem(preference, enabled ? "off" : "on");
    window.dispatchEvent(new Event(changed));
  }}>Evidence sound{enabled === null ? "" : enabled ? " on" : " off"}</button>;
}
