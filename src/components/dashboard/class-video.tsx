"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useTransition } from "react";
import { type StartResult, startClassVideo } from "@/app/actions/video";
import type { Level } from "@/lib/classes";
import { Notice } from "@/components/forms/fields";

// Loaded only when someone presses play: it is a large script.
const MuxPlayer = dynamic(() => import("@mux/mux-player-react"), {
  ssr: false,
});

const SEND_EVERY = 30;
type Started = Extract<StartResult, { ok: true }>;
/** Where the video stopped, and the seconds played but not sent yet. */
type Stopped = { at: number; pending: number };

/** A big play button, then the video. Links are made when it is pressed. */
export function ClassVideo({ level }: { level: Level }) {
  const [busy, start] = useTransition();
  const [started, setStarted] = useState<Started>();
  const [error, setError] = useState<string>();
  // After the internet drops, play carries on from here.
  const [stopped, setStopped] = useState<Stopped>();

  function open() {
    setError(undefined);
    start(async () => {
      const result = await startClassVideo(level).catch(() => null);
      if (result?.ok) setStarted(result);
      else
        setError(
          result?.error ??
            "The video didn't open. Please check the internet and try again.",
        );
    });
  }

  if (started)
    return (
      <VideoPlayer
        {...started}
        from={stopped}
        onStopped={(message, where) => {
          setStarted(undefined);
          setStopped(where);
          setError(message);
        }}
      />
    );
  return (
    <div className="grid gap-4">
      {error && <Notice tone="error">{error}</Notice>}
      <button
        type="button"
        onClick={open}
        disabled={busy}
        className="grid min-h-64 cursor-pointer place-items-center rounded-card bg-ink p-6 text-paper disabled:cursor-wait sm:aspect-video sm:min-h-0"
      >
        <span className="grid justify-items-center gap-4">
          <svg viewBox="0 0 64 64" aria-hidden className="size-20">
            <circle cx="32" cy="32" r="30" className="fill-mustard" />
            <path d="M26 21v22l18-11Z" className="fill-ink" />
          </svg>
          <span className="text-xl font-semibold">
            {busy ? "Opening…" : "Play class video"}
          </span>
        </span>
      </button>
    </div>
  );
}

export function VideoPlayer({
  video,
  playId,
  from,
  onStopped,
}: Omit<Started, "ok"> & {
  from?: Stopped;
  onStopped: (message: string, where: Stopped) => void;
}) {
  // Seconds played but not sent yet, the last position, and the length.
  const watch = useRef({
    pending: from?.pending ?? 0,
    at: from?.at ?? 0,
    duration: 0,
  });

  function send(leaving = false) {
    const w = watch.current;
    const seconds = w.pending;
    if (!playId || seconds < 1 || !w.duration) return;
    w.pending = 0;
    const body = JSON.stringify({ id: playId, seconds, duration: w.duration });
    if (leaving) {
      navigator.sendBeacon("/api/video/watch", body);
      return;
    }
    // If the internet drops, the time is kept for the next update.
    fetch("/api/video/watch", { method: "POST", body, keepalive: true })
      .then((r) => {
        if (r.status >= 500) w.pending += seconds;
      })
      .catch(() => {
        w.pending += seconds;
      });
  }

  const sendRef = useRef(send);
  useEffect(() => {
    sendRef.current = send;
  });
  useEffect(() => {
    const leave = () => sendRef.current(true);
    window.addEventListener("pagehide", leave);
    return () => {
      window.removeEventListener("pagehide", leave);
      leave();
    };
  }, []);

  return (
    <MuxPlayer
      playbackId={video.playbackId}
      tokens={video.tokens}
      streamType="on-demand"
      title="Class video"
      startTime={from?.at}
      accentColor="var(--color-mustard)"
      autoPlay
      // No viewing data goes to Mux; we count plays ourselves.
      disableTracking
      disableCookies
      className="aspect-video w-full overflow-hidden rounded-card bg-ink"
      onTimeUpdate={(e) => {
        const el = e.currentTarget as unknown as HTMLVideoElement;
        const w = watch.current;
        const step = el.currentTime - w.at;
        w.at = el.currentTime;
        if (Number.isFinite(el.duration)) w.duration = el.duration;
        // Bigger steps are jumps along the bar, not watching.
        if (step > 0 && step < 3) w.pending += step;
        if (w.pending >= SEND_EVERY) send();
      }}
      onPause={() => send()}
      onEnded={() => send()}
      onError={() => {
        // Usually the internet is down, so the unsent time is handed on.
        const { at, pending } = watch.current;
        watch.current.pending = 0;
        onStopped(
          "The video stopped. Please check the internet, then press play again. It carries on from where it stopped.",
          { at, pending },
        );
      }}
    />
  );
}
