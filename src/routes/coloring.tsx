import { createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  Eraser,
  Palette,
  RotateCcw,
  Sparkles,
  Undo2,
  Users,
  Wifi,
  WifiOff,
} from "lucide-react";
import { useEffect, useRef, useState, type MouseEvent } from "react";

import a1 from "@/assets/a1.png";
import a2 from "@/assets/a2.png";
import a3 from "@/assets/a3.png";
import a4 from "@/assets/a4.png";
import a5 from "@/assets/a5.png";
import a6 from "@/assets/a6.png";
import coloringWaitingBg from "@/assets/coloring-waiting-bg.png";

import {
  useColoringSocket,
  type ColoringEvent,
  type Side,
} from "@/hooks/useColoringSocket";

export const Route = createFileRoute("/coloring")({
  head: () => ({
    meta: [
      { title: "Doodle & Coloring — Ananda" },
      {
        name: "description",
        content:
          "A quiet little coloring space where two people create something together.",
      },
      { property: "og:title", content: "Doodle & Coloring — Ananda" },
      {
        property: "og:description",
        content: "Color together, one side at a time.",
      },
      { property: "og:type", content: "website" },
    ],
  }),
  component: ColoringPage,
});

/* -------------------------------------------------------------------------- */
/*                                  DRAWINGS                                  */
/* -------------------------------------------------------------------------- */

type Drawing = {
  id: string;
  src: string;
  name: string;
  emoji: string;
};

const DRAWINGS: Drawing[] = [
  { id: "a1", src: a1, name: "Little Garden", emoji: "🌷" },
  { id: "a2", src: a2, name: "A Quiet Day", emoji: "🌤️" },
  { id: "a3", src: a3, name: "Tiny Friends", emoji: "🐻" },
  { id: "a4", src: a4, name: "Dreamy World", emoji: "🌙" },
  { id: "a5", src: a5, name: "Little Adventure", emoji: "🌿" },
  { id: "a6", src: a6, name: "Pond Friends", emoji: "🪷" },
];

const DEFAULT_DRAWING: Drawing =
  DRAWINGS[0] ?? { id: "a1", src: a1, name: "Little Garden", emoji: "🌷" };

/* -------------------------------------------------------------------------- */
/*                                   COLORS                                   */
/* -------------------------------------------------------------------------- */

const COLORS = [
  "#FF6B81",
  "#FF9F68",
  "#FFD166",
  "#8BD450",
  "#58C4DD",
  "#6C8CFF",
  "#A98BFF",
  "#E78AC3",
  "#8B6F47",
  "#6B7280",
  "#FFFFFF",
  "#1F2937",
];

const DEFAULT_COLOR = COLORS[0] ?? "#FF6B81";

/* -------------------------------------------------------------------------- */
/*                            WEBSOCKET URL HELPER                            */
/* -------------------------------------------------------------------------- */

function getColoringSocketUrl() {
  const base = import.meta.env.VITE_COLORING_WS_URL as string | undefined;

  if (!base) return "";

  return base.endsWith("/ws/coloring")
    ? base
    : `${base.replace(/\/$/, "")}/ws/coloring`;
}

/* -------------------------------------------------------------------------- */
/*                                  ROUTE UI                                  */
/* -------------------------------------------------------------------------- */

function ColoringPage() {
  const navigate = useNavigate();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);

  const [selectedDrawing, setSelectedDrawing] = useState<Drawing>(DEFAULT_DRAWING);

  const [selectedColor, setSelectedColor] = useState(DEFAULT_COLOR);

  const [tool, setTool] = useState<"fill" | "eraser">("fill");

  const [history, setHistory] = useState<ImageData[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const [showDrawings, setShowDrawings] = useState(false);

  const [partnerLeftNotice, setPartnerLeftNotice] = useState(false);

  /* ------------------------------------------------------------------------ */
  /*                             CANVAS HELPERS                               */
  /* ------------------------------------------------------------------------ */

  const drawBaseImage = (src: string) => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d", {
      willReadFrequently: true,
    });

    if (!ctx) return;

    const image = new Image();

    image.onload = () => {
      imageRef.current = image;

<<<<<<< HEAD
      const size = 760; // fixed for every client, never derived from window size
=======
      const size = 760;

>>>>>>> origin/main
      canvas.width = size;
      canvas.height = size;

      ctx.clearRect(0, 0, size, size);

      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, size, size);

      ctx.drawImage(image, 0, 0, size, size);

      ctx.save();

      ctx.beginPath();
      ctx.moveTo(size / 2, 0);
      ctx.lineTo(size / 2, size);

      ctx.setLineDash([8, 8]);
      ctx.lineWidth = 2;
      ctx.strokeStyle = "rgba(120, 90, 140, 0.45)";

      ctx.stroke();
      ctx.restore();

      const initial = ctx.getImageData(0, 0, size, size);

      setHistory([initial]);
      setHistoryIndex(0);
    };

    image.src = src;
  };

  useEffect(() => {
    drawBaseImage(selectedDrawing.src);
  }, [selectedDrawing]);

  useEffect(() => {
    const handleResize = () => {
      if (imageRef.current) {
        drawBaseImage(selectedDrawing.src);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [selectedDrawing]);

  /* ------------------------------------------------------------------------ */
  /*                             SAVE HISTORY                                  */
  /* ------------------------------------------------------------------------ */

  const saveHistory = () => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);

    setHistory((previous) => {
      const trimmed = previous.slice(0, historyIndex + 1);

      return [...trimmed, snapshot];
    });

    setHistoryIndex((previous) => previous + 1);
  };

  /* ------------------------------------------------------------------------ */
  /*                              FLOOD FILL                                  */
  /* ------------------------------------------------------------------------ */

  const floodFill = (
    canvas: HTMLCanvasElement,
    x: number,
    y: number,
    fillColor: string,
    fillSide: Side,
  ) => {
    const ctx = canvas.getContext("2d", {
      willReadFrequently: true,
    });

    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);

    const data = imageData.data;

    const startX = Math.floor(x);
    const startY = Math.floor(y);

    if (
      startX < 0 ||
      startY < 0 ||
      startX >= canvas.width ||
      startY >= canvas.height
    ) {
      return;
    }

    const startIsCorrectSide =
      fillSide === "left"
        ? startX < canvas.width / 2
        : startX >= canvas.width / 2;

    if (!startIsCorrectSide) {
      return;
    }

    if (Math.abs(startX - canvas.width / 2) < 4) {
      return;
    }

    const startIndex = (startY * canvas.width + startX) * 4;

    /*
     * FIXED: added `?? 0` fallbacks. TypeScript's noUncheckedIndexedAccess
     * types every Uint8ClampedArray read as `number | undefined` since it
     * can't prove the index is in range. We've already bounds-checked
     * startX/startY above, so these are always in range at runtime — the
     * fallback just satisfies the type checker without changing behavior.
     */
    const targetColor = {
      r: data[startIndex] ?? 0,
      g: data[startIndex + 1] ?? 0,
      b: data[startIndex + 2] ?? 0,
      a: data[startIndex + 3] ?? 0,
    };

    const hexToRgb = (hex: string) => {
      const clean = hex.replace("#", "");

      return {
        r: parseInt(clean.slice(0, 2), 16),
        g: parseInt(clean.slice(2, 4), 16),
        b: parseInt(clean.slice(4, 6), 16),
        a: 255,
      };
    };

    const replacement = hexToRgb(fillColor);

    if (
      targetColor.r === replacement.r &&
      targetColor.g === replacement.g &&
      targetColor.b === replacement.b
    ) {
      return;
    }

    /*
     * FIXED: same `?? 0` fallback here. The flood-fill loop below
     * bounds-checks currentX/currentY before computing `index`, so this
     * is also always in range at runtime.
     */
    const matchesTarget = (index: number) => {
      return (
        Math.abs((data[index] ?? 0) - targetColor.r) < 20 &&
        Math.abs((data[index + 1] ?? 0) - targetColor.g) < 20 &&
        Math.abs((data[index + 2] ?? 0) - targetColor.b) < 20 &&
        Math.abs((data[index + 3] ?? 0) - targetColor.a) < 20
      );
    };

    const stack: [number, number][] = [[startX, startY]];

    const visited = new Uint8Array(canvas.width * canvas.height);

    while (stack.length) {
      const [currentX, currentY] = stack.pop()!;

      const sameSide =
        fillSide === "left"
          ? currentX < canvas.width / 2
          : currentX >= canvas.width / 2;

      if (!sameSide) continue;

      if (
        currentX < 0 ||
        currentY < 0 ||
        currentX >= canvas.width ||
        currentY >= canvas.height
      ) {
        continue;
      }

      const pixelPosition = currentY * canvas.width + currentX;

      if (visited[pixelPosition]) continue;

      visited[pixelPosition] = 1;

      const index = pixelPosition * 4;

      if (!matchesTarget(index)) continue;

      data[index] = replacement.r;
      data[index + 1] = replacement.g;
      data[index + 2] = replacement.b;
      data[index + 3] = replacement.a;

      stack.push([currentX + 1, currentY]);
      stack.push([currentX - 1, currentY]);
      stack.push([currentX, currentY + 1]);
      stack.push([currentX, currentY - 1]);
    }

    ctx.putImageData(imageData, 0, 0);
  };

  /* ------------------------------------------------------------------------ */
  /*                                ERASER                                    */
  /* ------------------------------------------------------------------------ */

  const eraseAt = (x: number, y: number) => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    ctx.save();

    ctx.beginPath();
    ctx.arc(x, y, 18, 0, Math.PI * 2);

    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.restore();
  };

  /* ------------------------------------------------------------------------ */
  /*                             WEBSOCKET SETUP                               */
  /* ------------------------------------------------------------------------ */

  const handleRemoteEvent = (event: ColoringEvent) => {
    const canvas = canvasRef.current;

    if (!canvas || !partnerPresent || !side) {
      return;
    }

    if (
      event.type === "fill" &&
      event.x != null &&
      event.y != null &&
      event.color &&
      event.side
    ) {
      floodFill(canvas, event.x, event.y, event.color, event.side);

      saveHistory();
    }

    if (event.type === "eraser" && event.x != null && event.y != null) {
      eraseAt(event.x, event.y);

      saveHistory();
    }

    if (event.type === "reset") {
      if (imageId) {
        const match = DRAWINGS.find((drawing) => drawing.id === imageId);

        if (match) {
          drawBaseImage(match.src);
        }
      }
    }
  };

  const { status, side, imageId, partnerPresent, sendEvent } =
    useColoringSocket({
      url: getColoringSocketUrl(),
      onRemoteEvent: handleRemoteEvent,
      onPartnerLeft: () => setPartnerLeftNotice(true),
    });
  const { status, side, imageId, partnerPresent, sendEvent, leaveRoom } =
    useColoringSocket({
      url: getColoringSocketUrl(),

      onRemoteEvent: handleRemoteEvent,

      onPartnerLeft: () => {
        setPartnerLeftNotice(true);
      },
    });

  useEffect(() => {
    if (!imageId || !partnerPresent || !side) {
      return;
    }

    const match = DRAWINGS.find((drawing) => drawing.id === imageId);

    if (!match) {
      console.warn("Unknown drawing received from server:", imageId);
      return;
    }

    setPartnerLeftNotice(false);

    setSelectedDrawing(match);

    drawBaseImage(match.src);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [imageId, partnerPresent, side]);

  const connected = status === "connected" || status === "matched";

  const isMatched =
    status === "matched" && partnerPresent && side !== null && imageId !== null;

  /* ------------------------------------------------------------------------ */
  /*                        PARTNER-LEFT ACTIONS                              */
  /* ------------------------------------------------------------------------ */

  const handleContinueWaiting = () => {
    setPartnerLeftNotice(false);
  };

  const handleLeaveAfterPartnerLeft = () => {
    leaveRoom();
    navigate({ to: "/activity-zone" });
  };

  /* ------------------------------------------------------------------------ */
  /*                                  UNDO                                    */
  /* ------------------------------------------------------------------------ */

  const undo = () => {
    if (historyIndex <= 0) return;

    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    const previousState = history[historyIndex - 1];

    if (!previousState) return;

    ctx.putImageData(previousState, 0, 0);

    setHistoryIndex((previous) => previous - 1);
  };

  /* ------------------------------------------------------------------------ */
  /*                                  RESET                                   */
  /* ------------------------------------------------------------------------ */

  const resetDrawing = () => {
    if (!isMatched || !imageId) return;

    const match = DRAWINGS.find((drawing) => drawing.id === imageId);

    if (!match) return;

    drawBaseImage(match.src);

    sendEvent({
      type: "reset",
    });
  };

  /* ------------------------------------------------------------------------ */
  /*                              CANVAS CLICK                                */
  /* ------------------------------------------------------------------------ */

  const handleCanvasClick = (event: MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    if (!isMatched || !side) return;

    const rect = canvas.getBoundingClientRect();

    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    const x = (event.clientX - rect.left) * scaleX;
    const y = (event.clientY - rect.top) * scaleY;

    if (Math.abs(x - canvas.width / 2) < 5) {
      return;
    }

    const clickedSide: Side = x < canvas.width / 2 ? "left" : "right";

    if (clickedSide !== side) {
      return;
    }

    if (tool === "fill") {
      floodFill(canvas, x, y, selectedColor, side);

      saveHistory();

      sendEvent({
        type: "fill",
        x,
        y,
        color: selectedColor,
        side,
      });

      return;
    }

    if (tool === "eraser") {
      eraseAt(x, y);

      saveHistory();

      sendEvent({
        type: "eraser",
        x,
        y,
        side,
      });
    }
  };

  /* ------------------------------------------------------------------------ */
  /*                              DRAWING CARD                                */
  /* ------------------------------------------------------------------------ */

  const DrawingSelector = () => {
    return (
      <div className="absolute inset-x-0 bottom-0 z-20 border-t border-white/10 bg-[#17131f]/95 p-4 backdrop-blur-xl">
        <div className="mx-auto max-w-6xl">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <p className="font-display text-sm font-bold text-white">
                Choose a little world
              </p>

              <p className="text-xs text-white/50">
                Pick a drawing to color together
              </p>
            </div>

            <button
              type="button"
              onClick={() => setShowDrawings(false)}
              className="text-xs text-white/50 hover:text-white"
            >
              Close
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
            {DRAWINGS.map((drawing) => (
              <button
                type="button"
                key={drawing.id}
                onClick={() => {
                  setSelectedDrawing(drawing);
                  setShowDrawings(false);
                }}
                className={`group overflow-hidden rounded-2xl border transition-all ${
                  selectedDrawing.id === drawing.id
                    ? "border-violet-300 bg-violet-300/10 shadow-lg"
                    : "border-white/10 bg-white/5 hover:border-white/25"
                }`}
              >
                <div className="aspect-square overflow-hidden bg-white">
                  <img
                    src={drawing.src}
                    alt={drawing.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                <div className="p-2 text-left">
                  <p className="truncate text-xs font-semibold text-white">
                    {drawing.emoji} {drawing.name}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  /* ------------------------------------------------------------------------ */
  /*                                  RETURN                                  */
  /* ------------------------------------------------------------------------ */

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0c0a10] text-white">
      {/* ==================================================================== */}
      {/* PAGE-WIDE BACKGROUND — now spans the entire route, not just the      */}
      {/* waiting card. Sits behind everything via fixed + z-0, with a dark    */}
      {/* scrim so header/cards/canvas text stay legible across all states.   */}
      {/* ==================================================================== */}

      <div
        className="fixed inset-0 z-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${coloringWaitingBg})` }}
        aria-hidden="true"
      />

      <div className="fixed inset-0 z-0 bg-[#0c0a10]/78" aria-hidden="true" />

      <div className="pointer-events-none fixed inset-0 z-0">
        <div className="absolute left-1/4 top-0 h-96 w-96 rounded-full bg-violet-500/10 blur-[120px]" />

        <div className="absolute bottom-0 right-0 h-96 w-96 rounded-full bg-amber-500/10 blur-[120px]" />
      </div>

      <header className="relative z-10 border-b border-white/10 bg-[#0c0a10]/60 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => window.history.back()}
              className="grid size-10 place-items-center rounded-2xl border border-white/10 bg-white/5 transition hover:bg-white/10"
              aria-label="Go back"
            >
              <ArrowLeft className="size-4" />
            </button>

            <div>
              <div className="flex items-center gap-2">
                <Palette className="size-5 text-violet-300" />

                <h1 className="font-display text-xl font-bold">
                  Doodle & Coloring
                </h1>

                <span>🎨</span>
              </div>

              <p className="text-xs text-white/50">
                Make something together, quietly.
              </p>
            </div>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <div
              className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs ${
                connected
                  ? "border-emerald-400/20 bg-emerald-400/10 text-emerald-300"
                  : "border-white/10 bg-white/5 text-white/40"
              }`}
            >
              {connected ? (
                <Wifi className="size-3.5" />
              ) : (
                <WifiOff className="size-3.5" />
              )}

              {connected ? "Connected" : "Connecting…"}
            </div>

            <div
              className={`flex items-center gap-2 rounded-full border px-3 py-2 text-xs ${
                partnerPresent
                  ? "border-pink-300/20 bg-pink-300/10 text-pink-200"
                  : "border-white/10 bg-white/5 text-white/40"
              }`}
            >
              <Users className="size-3.5" />

              {partnerPresent ? "Partner is here" : "Waiting for someone"}
            </div>
          </div>
        </div>
      </header>

      {/* Partner left banner */}
      {partnerLeftNotice && (
        <div className="relative z-10 mx-auto mt-4 max-w-3xl rounded-2xl border border-amber-300/20 bg-amber-300/10 px-4 py-3 text-center text-sm text-amber-200">
          Your partner left. Your artwork is saved — a new coloring partner will
          join soon.
          <button
            onClick={() => setPartnerLeftNotice(false)}
            className="ml-3 text-amber-100/70 underline hover:text-amber-100"
          >
            Dismiss
          </button>
        </div>
      )}
      {/* ------------------------------------------------------------------ */}
      {/* Main                                                               */}
      {/* ------------------------------------------------------------------ */}

      <main className="relative z-10 mx-auto flex min-h-[calc(100vh-81px)] max-w-7xl flex-col px-4 py-5 lg:flex-row lg:gap-6">
        {/* ================================================================= */}
        {/* LEFT — compact status only, no duplicate copy                     */}
        {/* ================================================================= */}

        <aside className="mb-5 flex w-full flex-col justify-between lg:mb-0 lg:w-64">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-violet-300">
              A shared canvas
            </p>

            <div className="rounded-3xl border border-white/10 bg-black/30 p-4 backdrop-blur-xl">
              <div className="flex items-center gap-3">
                <div className="grid size-10 place-items-center rounded-2xl bg-violet-300/15">
                  🎨
                </div>

                <div>
                  <p className="text-sm font-semibold">Your side</p>

                  <p className="text-xs text-white/40">
                    {isMatched && side
                      ? side === "left"
                        ? "Left half"
                        : "Right half"
                      : "Not assigned yet"}
                  </p>
                </div>
              </div>

              <div className="mt-4 h-px bg-white/10" />

              <div className="mt-4 flex items-center gap-2 text-xs text-white/50">
                <span
                  className={`size-2 rounded-full ${
                    isMatched ? "bg-violet-300" : "bg-white/20"
                  }`}
                />

                {isMatched
                  ? "Pick a color and fill"
                  : "You'll be assigned a side when matched"}
              </div>
            </div>
          </div>

          <div className="hidden text-xs leading-relaxed text-white/40 lg:block">
            <Sparkles className="mb-2 size-4 text-violet-300/60" />

            No perfect art required.
            <br />

            Just make something together.
          </div>
        </aside>

        {/* ================================================================= */}
        {/* CENTER — the only part that changes per state                     */}
        {/* ================================================================= */}

        <section className="flex flex-1 flex-col items-center">
          {/* -------------------------------------------------------------- */}
          {/* STATE 1: waiting for a first match                              */}
          {/* -------------------------------------------------------------- */}

          {!isMatched && !partnerLeftNotice && (
            <div className="flex w-full max-w-3xl flex-1 flex-col items-center justify-center py-10">
              <div className="w-full rounded-[2rem] border border-white/15 bg-black/35 p-8 text-center shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-14">
                <div className="mx-auto mb-6 grid size-16 place-items-center rounded-full border border-white/20 bg-white/10 text-3xl backdrop-blur-sm">
                  🎨
                </div>

                <h2 className="font-display text-3xl font-bold sm:text-4xl">
                  Waiting for your partner…
                </h2>

                <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-white/70 sm:text-base">
                  You'll both get the same little drawing, each with your own
                  half to color.
                </p>

                <div className="mx-auto mt-8 flex w-fit items-center gap-3 rounded-full border border-white/20 bg-black/30 px-5 py-3 text-sm text-white/80 backdrop-blur">
                  <span className="size-2 animate-pulse rounded-full bg-violet-300" />
                  Looking for someone to color with…
                </div>
              </div>
            </div>
          )}

          {/* -------------------------------------------------------------- */}
          {/* STATE 2: partner left mid-session                              */}
          {/* -------------------------------------------------------------- */}

          {!isMatched && partnerLeftNotice && (
            <div className="flex w-full max-w-3xl flex-1 flex-col items-center justify-center py-10">
              <div className="w-full rounded-[2rem] border border-amber-300/25 bg-black/40 p-8 text-center backdrop-blur-xl sm:p-12">
                <div className="mx-auto mb-6 grid size-16 place-items-center rounded-full border border-amber-300/30 bg-amber-300/10 text-3xl">
                  🕊️
                </div>

                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
                  Your partner left
                </p>

                <h2 className="font-display text-2xl font-bold sm:text-3xl">
                  Want to keep going?
                </h2>

                <p className="mx-auto mt-3 max-w-sm text-sm leading-relaxed text-white/60">
                  That little drawing didn't get finished together. You can
                  wait for a new partner and start a fresh one, or head back
                  for now.
                </p>

                <div className="mx-auto mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
                  <button
                    type="button"
                    onClick={handleContinueWaiting}
                    className="rounded-full bg-violet-300 px-6 py-3 text-sm font-semibold text-violet-950 transition hover:bg-violet-200"
                  >
                    Find a new partner
                  </button>

                  <button
                    type="button"
                    onClick={handleLeaveAfterPartnerLeft}
                    className="rounded-full border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-white/70 transition hover:bg-white/10"
                  >
                    Leave for now
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* -------------------------------------------------------------- */}
          {/* STATE 3: matched — canvas                                       */}
          {/* -------------------------------------------------------------- */}

          {isMatched && (
            <>
              <div className="mb-4 flex w-full max-w-3xl items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-white/40">
                    Currently coloring
                  </p>

                  <h2 className="mt-1 font-display text-lg font-bold">
                    {selectedDrawing.emoji} {selectedDrawing.name}
                  </h2>
                </div>

                <div className="flex items-center gap-2 rounded-2xl border border-emerald-300/10 bg-emerald-300/5 px-3 py-2 text-xs font-semibold text-emerald-200">
                  <Users className="size-4" />
                  Coloring together
                </div>
              </div>

              <div className="relative w-full max-w-3xl overflow-hidden rounded-[2rem] border border-white/10 bg-white p-2 shadow-2xl shadow-black/40">
                <canvas
                  ref={canvasRef}
                  onClick={handleCanvasClick}
                  className="block aspect-square w-full cursor-crosshair rounded-[1.5rem]"
                />

                <div
                  className={`pointer-events-none absolute left-5 top-5 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur ${
                    side === "left"
                      ? "border-violet-300/30 bg-violet-950/90 text-violet-200"
                      : "border-pink-300/20 bg-pink-950/80 text-pink-200"
                  }`}
                >
                  {side === "left" ? "YOU" : "PARTNER"}
                </div>

                <div
                  className={`pointer-events-none absolute right-5 top-5 rounded-full border px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider backdrop-blur ${
                    side === "right"
                      ? "border-violet-300/30 bg-violet-950/90 text-violet-200"
                      : "border-pink-300/20 bg-pink-950/80 text-pink-200"
                  }`}
                >
                  {side === "right" ? "YOU" : "PARTNER"}
                </div>

                <div className="pointer-events-none absolute bottom-2 left-1/2 top-2 w-px -translate-x-1/2 border-l border-dashed border-violet-400/50" />
              </div>

              <div className="mt-4 w-full max-w-3xl rounded-3xl border border-white/10 bg-black/35 p-4 backdrop-blur-xl">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    {COLORS.map((color) => (
                      <button
                        type="button"
                        key={color}
                        onClick={() => {
                          setSelectedColor(color);
                          setTool("fill");
                        }}
                        aria-label={`Select color ${color}`}
                        className={`size-7 rounded-full border-2 transition-all hover:scale-110 ${
                          selectedColor === color && tool === "fill"
                            ? "scale-110 border-white shadow-lg"
                            : "border-white/20"
                        }`}
                        style={{
                          backgroundColor: color,
                        }}
                      />
                    ))}
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setTool("fill")}
                      className={`grid size-10 place-items-center rounded-xl border transition ${
                        tool === "fill"
                          ? "border-violet-300/30 bg-violet-300/15 text-violet-200"
                          : "border-white/10 bg-white/5 text-white/50 hover:bg-white/10"
                      }`}
                      title="Color"
                    >
                      <Palette className="size-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setTool("eraser")}
                      className={`grid size-10 place-items-center rounded-xl border transition ${
                        tool === "eraser"
                          ? "border-violet-300/30 bg-violet-300/15 text-violet-200"
                          : "border-white/10 bg-white/5 text-white/50 hover:bg-white/10"
                      }`}
                      title="Eraser"
                    >
                      <Eraser className="size-4" />
                    </button>

                    <button
                      type="button"
                      onClick={undo}
                      disabled={historyIndex <= 0}
                      className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/50 transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-25"
                      title="Undo"
                    >
                      <Undo2 className="size-4" />
                    </button>

                    <button
                      type="button"
                      onClick={resetDrawing}
                      className="grid size-10 place-items-center rounded-xl border border-white/10 bg-white/5 text-white/50 transition hover:bg-white/10"
                      title="Reset"
                    >
                      <RotateCcw className="size-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-white/40 sm:hidden">
                  <span
                    className={`size-2 rounded-full ${
                      partnerPresent ? "bg-emerald-400" : "bg-white/20"
                    }`}
                  />

                  {partnerPresent
                    ? "Your coloring partner is here"
                    : "Waiting for a coloring partner…"}
                </div>
              </div>
            </>
          )}
        </section>

        {/* ================================================================= */}
        {/* RIGHT — the single "how it works" explainer, no duplicates         */}
        {/* ================================================================= */}

        <aside className="mt-5 w-full lg:mt-0 lg:w-64">
          <div className="rounded-3xl border border-white/10 bg-black/30 p-5 backdrop-blur-xl">
            <div className="mb-4 flex items-center gap-3">
              <div className="grid size-10 place-items-center rounded-2xl bg-pink-300/10">
                🌸
              </div>

              <div>
                <p className="text-sm font-semibold">Coloring together</p>

                <p className="text-xs text-white/40">One half each</p>
              </div>
            </div>

            <div className="space-y-4 text-xs leading-relaxed text-white/50">
              <div className="flex gap-3">
                <span className="text-violet-300">01</span>

                <span>You're matched with someone automatically.</span>
              </div>

              <div className="flex gap-3">
                <span className="text-violet-300">02</span>

                <span>
                  You color your assigned half —{" "}
                  {side
                    ? side === "left"
                      ? "left"
                      : "right"
                    : "left or right"}
                  {isMatched && side
                    ? side === "left"
                      ? "left"
                      : "right"
                    : "your side"}
                  .
                </span>
              </div>

              <div className="flex gap-3">
                <span className="text-pink-300">03</span>

                <span>Your partner colors the other half, live.</span>
              </div>
            </div>

            <div className="mt-5 rounded-2xl border border-white/10 bg-black/20 p-3 text-center text-xs text-white/40">
              ✨ The final picture belongs to both of you.
            </div>
          </div>
        </aside>
      </main>

      {isMatched && showDrawings && <DrawingSelector />}
    </div>
  );
}
}
