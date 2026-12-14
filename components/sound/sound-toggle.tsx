"use client";

import { useEffect, useSyncExternalStore } from "react";
import { Icon } from "../shared/icon";
import { isMuted, pauseAudio, play, setMuted, subscribe, unlock } from "./sound";

export function SoundToggle() {
  const muted = useSyncExternalStore(subscribe, isMuted, () => false);

  useEffect(() => {
    const tap = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("a")) play("tap");
    };
    const visibility = () => (document.hidden ? pauseAudio() : unlock());
    window.addEventListener("pointerup", unlock, true);
    window.addEventListener("keydown", unlock, true);
    window.addEventListener("click", tap);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      window.removeEventListener("pointerup", unlock, true);
      window.removeEventListener("keydown", unlock, true);
      window.removeEventListener("click", tap);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return (
    <button
      type="button"
      className="nav-sound"
      aria-label="Sound effects"
      aria-pressed={!muted}
      title={muted ? "Turn sound on" : "Turn sound off"}
      onClick={() => setMuted(!muted)}
    >
      <Icon name={muted ? "muted" : "sound"} />
    </button>
  );
}
