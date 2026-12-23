"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Music, Pause } from "lucide-react";
import styles from "./ChristmasLights.module.css";

export default function ChristmasLights({ footer = false }: { footer?: boolean }) {
  if (usePathname() !== "/") return null;

  return (
    <div className={`${styles.strand} ${footer ? styles.footer : ""}`}>
      {Array.from({ length: 8 }, (_, index) => (
        <span key={index}>
          <i />
          <i />
          <i />
        </span>
      ))}
      {!footer && (
        <SantaMusic>
        <svg aria-hidden="true" viewBox="0 0 76 70" focusable="false">
          <defs>
            <radialGradient id="santaRed" cx=".35" cy=".25" r=".8">
              <stop stopColor="#ff6655" />
              <stop offset=".55" stopColor="#e51a32" />
              <stop offset="1" stopColor="#8d0826" />
            </radialGradient>
            <radialGradient id="santaSnow" cx=".4" cy=".3" r=".75">
              <stop stopColor="white" />
              <stop offset=".65" stopColor="#fffaf2" />
              <stop offset="1" stopColor="#b5cada" />
            </radialGradient>
          </defs>
          <g className={styles.wave}>
            <path d="M43 57Q61 57 64 34" fill="none" stroke="#cc1029" strokeWidth="12" />
            <path fill="url(#santaRed)" d="M58 37Q48 24 58 28C57 12 77 16 70 34L68 39Z" />
            <rect x="55" y="34" width="16" height="7" rx="3" fill="url(#santaSnow)" />
          </g>
          <path fill="url(#santaSnow)" d="M10 28Q1 44 11 51Q11 60 22 60Q31 74 42 60Q53 60 53 50Q61 43 52 28Z" />
          <ellipse cx="31" cy="35" rx="19" ry="13" fill="#ffbc91" />
          <g fill="#392435">
            <circle cx="23" cy="35" r="2.4" />
            <circle cx="39" cy="35" r="2.4" />
            <ellipse cx="31" cy="48" rx="5" ry="5" />
          </g>
          <path fill="url(#santaSnow)" d="M31 42Q22 37 14 47Q22 54 31 46Q40 54 48 47Q40 37 31 42" />
          <ellipse cx="31" cy="41" rx="5" ry="4" fill="#f47c67" />
          <path fill="url(#santaRed)" d="M9 24Q17 -12 56 14L52 19L46 16L52 26Z" />
          <g fill="url(#santaSnow)">
            <path d="M10 20Q29 14 51 20C58 22 55 32 49 30Q30 25 12 30C5 32 3 23 10 20" />
            <circle cx="56" cy="14" r="6" />
          </g>
        </svg>
        </SantaMusic>
      )}
    </div>
  );
}

function SantaMusic({ children }: { children: React.ReactNode }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const player = audio.current;
    if (!player) return;
    player.volume = 0.35;
    // Keep the Santa button available if the browser requires a user gesture.
    void player.play().catch(() => {});
    return () => player.pause();
  }, []);

  useEffect(() => {
    const player = audio.current;
    if (!player || !playing) return;
    const timer = window.setTimeout(() => {
      player.pause();
      player.currentTime = 0;
    }, Math.max(0, 30 - player.currentTime) * 1000);
    return () => window.clearTimeout(timer);
  }, [playing]);

  if (failed) return <div className={styles.santa}>{children}</div>;

  const label = playing ? "Pause Christmas music" : "Play Christmas music";
  return (
    <>
      <audio ref={audio} src="/audio/christmas-tune.mp3"
        onEnded={() => setPlaying(false)}
        onWaiting={() => setPlaying(false)}
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onError={() => setFailed(true)} />
      <button type="button" className={styles.santa} title={label} aria-label={label}
        onClick={() => {
          const player = audio.current;
          if (!player) return;
          if (!player.paused) return player.pause();
          player.volume = 0.35;
          player.play().catch(() => setPlaying(false));
        }}>
        {children}
        <strong className={styles.badge} aria-hidden="true">
          {playing ? <Pause size={13} /> : <Music size={13} />}
        </strong>
      </button>
    </>
  );
}
