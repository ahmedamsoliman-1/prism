"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Play the partial square wave as actual sine oscillators. It is deliberately
 * quiet, capped at 16 harmonics, and stops on unmount.
 */
export function HarmonicAudio({ harmonics }: { harmonics: number }) {
  const [playing, setPlaying] = useState(false);
  const contextRef = useRef<AudioContext | null>(null);
  const nodesRef = useRef<OscillatorNode[]>([]);

  useEffect(() => {
    return () => {
      for (const node of nodesRef.current) {
        try {
          node.stop();
        } catch {
          // already stopped
        }
      }
      nodesRef.current = [];
      void contextRef.current?.close();
      contextRef.current = null;
    };
  }, []);

  const stop = () => {
    for (const node of nodesRef.current) {
      try {
        node.stop();
      } catch {
        // already stopped
      }
    }
    nodesRef.current = [];
    void contextRef.current?.close();
    contextRef.current = null;
    setPlaying(false);
  };

  const start = async () => {
    const Ctor =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!Ctor) return;

    const context = new Ctor();
    await context.resume();
    const master = context.createGain();
    master.gain.value = 0.08;
    master.connect(context.destination);

    const count = Math.max(1, Math.min(16, Math.trunc(harmonics)));
    for (let n = 1; n <= count; n += 2) {
      const oscillator = context.createOscillator();
      oscillator.type = "sine";
      oscillator.frequency.value = 110 * n;
      const gain = context.createGain();
      gain.gain.value = (4 / (Math.PI * n)) * 0.22;
      oscillator.connect(gain);
      gain.connect(master);
      oscillator.start();
      nodesRef.current.push(oscillator);
    }

    contextRef.current = context;
    setPlaying(true);
  };

  return (
    <button
      type="button"
      className="btn btn-ghost self-start"
      aria-pressed={playing}
      onClick={() => {
        if (playing) stop();
        else void start();
      }}
    >
      {playing ? "Stop audio" : "Play the harmonic sum"}
      <span aria-hidden="true" className="font-mono text-[10px] text-faint">
        {Math.min(16, harmonics)} odd sines
      </span>
    </button>
  );
}
