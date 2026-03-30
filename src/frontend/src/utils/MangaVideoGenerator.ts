import type { MangaPage, MangaPanel, PanelType } from "./mangaGenerator";

export interface VideoOptions {
  panelDuration: number;
  transitionDuration: number;
  onProgress?: (pct: number) => void;
}

type TransitionType = "slide" | "zoom" | "fade";

const CANVAS_W = 3840;
const CANVAS_H = 2160;
const FPS = 30;

function pickTransition(idx: number): TransitionType {
  const types: TransitionType[] = ["slide", "zoom", "fade"];
  return types[idx % types.length];
}

function drawPanel(
  ctx: CanvasRenderingContext2D,
  panel: MangaPanel,
  manga: { title: string },
  progress: number,
  transType: TransitionType,
  phase: "transition" | "hold",
  panelIndex: number,
  totalPanels: number,
) {
  const W = CANVAS_W;
  const H = CANVAS_H;

  ctx.save();

  if (phase === "transition") {
    const t = progress;
    if (transType === "slide") {
      ctx.translate((1 - t) * W, 0);
    } else if (transType === "zoom") {
      const scale = 0.8 + t * 0.2;
      ctx.translate(W / 2, H / 2);
      ctx.scale(scale, scale);
      ctx.translate(-W / 2, -H / 2);
      ctx.globalAlpha = t;
    } else {
      ctx.globalAlpha = t;
    }
  }

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = "#0B0B0B";
  ctx.fillRect(0, 0, W, 80);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 52px 'Arial Black', Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(manga.title, W / 2, 58);

  const padX = 120;
  const padY = 120;
  const contentX = padX;
  const contentY = padY;
  const contentW = W - padX * 2;
  const contentH = H - padY * 2;

  const bgColors: Record<PanelType, [string, string]> = {
    establishing: ["#e8f5e9", "#c8e6c9"],
    action: ["#fff3e0", "#ffe0b2"],
    dialogue: ["#e3f2fd", "#bbdefb"],
    closeup: ["#fce4ec", "#f8bbd9"],
    reaction: ["#f3e5f5", "#e1bee7"],
  };
  const [bgTop, bgBot] = bgColors[panel.type] || ["#f5f5f5", "#e0e0e0"];

  const grad = ctx.createLinearGradient(
    contentX,
    contentY,
    contentX,
    contentY + contentH,
  );
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBot);
  ctx.fillStyle = grad;
  ctx.fillRect(contentX, contentY, contentW, contentH);

  if (panel.type === "action") {
    ctx.save();
    const cx = contentX + contentW / 2;
    const cy = contentY + contentH / 2;
    for (let i = 0; i < 48; i++) {
      const angle = (i / 48) * Math.PI * 2;
      ctx.strokeStyle = "rgba(26,26,26,0.3)";
      ctx.lineWidth = 1 + (i % 3);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * 60, cy + Math.sin(angle) * 60);
      ctx.lineTo(cx + Math.cos(angle) * 1200, cy + Math.sin(angle) * 1200);
      ctx.stroke();
    }
    ctx.restore();
  }

  if (panel.type !== "establishing") {
    ctx.save();
    ctx.globalAlpha = 0.15;
    for (let dx = 0; dx < contentW; dx += 24) {
      for (let dy = contentH * 0.5; dy < contentH; dy += 24) {
        ctx.fillStyle = "#888";
        ctx.beginPath();
        ctx.arc(contentX + dx + 12, contentY + dy + 12, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  drawCharacterSilhouette(ctx, panel, contentX, contentY, contentW, contentH);

  if (panel.onomatopoeia && panel.type === "action") {
    ctx.save();
    ctx.font = "bold 180px 'Arial Black', Arial, sans-serif";
    ctx.fillStyle = "#F28C3A";
    ctx.strokeStyle = "#0B0B0B";
    ctx.lineWidth = 12;
    ctx.textAlign = "center";
    ctx.translate(contentX + contentW / 2, contentY + contentH * 0.4);
    ctx.rotate(-0.12);
    ctx.strokeText(panel.onomatopoeia, 0, 0);
    ctx.fillText(panel.onomatopoeia, 0, 0);
    ctx.restore();
  }

  if (panel.dialogue && panel.type !== "action") {
    drawSpeechBubble(
      ctx,
      panel.dialogue.replace(/"/g, ""),
      contentX + contentW * 0.6,
      contentY + contentH * 0.12,
      contentW * 0.35,
      contentH * 0.2,
    );
  }

  if (panel.thought && panel.type === "closeup") {
    drawThoughtBubble(
      ctx,
      panel.thought,
      contentX + contentW * 0.1,
      contentY + contentH * 0.1,
      contentW * 0.3,
      contentH * 0.18,
    );
  }

  ctx.fillStyle = "rgba(0,0,0,0.75)";
  ctx.fillRect(contentX, contentY + contentH - 100, contentW, 100);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 40px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(
    panel.scene,
    contentX + 30,
    contentY + contentH - 35,
    contentW - 60,
  );

  ctx.strokeStyle = "#0B0B0B";
  ctx.lineWidth = 30;
  ctx.strokeRect(contentX, contentY, contentW, contentH);

  ctx.fillStyle = "#0B0B0B";
  ctx.font = "bold 40px Arial, sans-serif";
  ctx.textAlign = "right";
  ctx.fillText(`${panelIndex + 1} / ${totalPanels}`, W - 40, H - 20);

  ctx.fillStyle = "#0B0B0B";
  ctx.fillRect(contentX, contentY - 60, 260, 55);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 32px Arial, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(panel.type.toUpperCase(), contentX + 16, contentY - 18);

  ctx.restore();
}

function drawCharacterSilhouette(
  ctx: CanvasRenderingContext2D,
  panel: MangaPanel,
  cx: number,
  cy: number,
  cw: number,
  ch: number,
) {
  const x = cx + cw / 2;
  const y = cy + ch * 0.75;
  const size = ch * 0.45;

  ctx.save();
  ctx.strokeStyle = "#0B0B0B";
  ctx.fillStyle = "#f5e6d3";
  ctx.lineWidth = 6;

  if (panel.type === "closeup") {
    ctx.beginPath();
    ctx.ellipse(x, y - size * 0.2, size * 0.35, size * 0.45, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#0B0B0B";
    ctx.beginPath();
    ctx.ellipse(
      x - size * 0.12,
      y - size * 0.25,
      size * 0.09,
      size * 0.11,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(
      x + size * 0.12,
      y - size * 0.25,
      size * 0.09,
      size * 0.11,
      0,
      0,
      Math.PI * 2,
    );
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x - size * 0.09, y - size * 0.28, size * 0.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + size * 0.15, y - size * 0.28, size * 0.03, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#1a1a1a";
    ctx.beginPath();
    ctx.ellipse(x, y - size * 0.58, size * 0.38, size * 0.22, 0, Math.PI, 0);
    ctx.fill();
  } else {
    const headR = size * 0.1;
    const bodyH = size * 0.4;
    ctx.beginPath();
    ctx.arc(x, y - bodyH - headR, headR, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#0B0B0B";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(x, y - bodyH);
    ctx.lineTo(x, y);
    ctx.stroke();
    if (panel.type === "action") {
      ctx.beginPath();
      ctx.moveTo(x, y - bodyH * 0.6);
      ctx.lineTo(x - size * 0.22, y - bodyH * 0.15);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y - bodyH * 0.6);
      ctx.lineTo(x + size * 0.28, y - bodyH * 0.65);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.moveTo(x, y - bodyH * 0.6);
      ctx.lineTo(x - size * 0.18, y - bodyH * 0.1);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x, y - bodyH * 0.6);
      ctx.lineTo(x + size * 0.18, y - bodyH * 0.1);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - size * 0.1, y + bodyH * 0.55);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + size * 0.1, y + bodyH * 0.55);
    ctx.stroke();
  }
  ctx.restore();
}

function drawSpeechBubble(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  w: number,
  h: number,
) {
  ctx.save();
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#0B0B0B";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx + 30, cy + h / 2 - 15);
  ctx.lineTo(cx + w * 0.35, cy + h / 2 + 60);
  ctx.lineTo(cx + 80, cy + h / 2 - 15);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.strokeStyle = "#0B0B0B";
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.fillStyle = "#0B0B0B";
  ctx.font = `bold ${Math.max(24, h * 0.18)}px Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  wrapText(ctx, text, cx, cy, w - 40, h * 0.22);
  ctx.restore();
}

function drawThoughtBubble(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  w: number,
  h: number,
) {
  ctx.save();
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#0B0B0B";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.ellipse(cx, cy, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.arc(cx + w * 0.3, cy + h / 2 + 20 + i * 22, 8 - i * 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = "#0B0B0B";
  ctx.font = `bold ${Math.max(24, h * 0.16)}px Arial, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  wrapText(ctx, text, cx, cy, w - 40, h * 0.2);
  ctx.restore();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
) {
  const words = text.split(" ");
  let line = "";
  const lines: string[] = [];
  for (const word of words) {
    const testLine = `${line + word} `;
    if (ctx.measureText(testLine).width > maxWidth && line !== "") {
      lines.push(line.trim());
      line = `${word} `;
    } else {
      line = testLine;
    }
  }
  if (line.trim()) lines.push(line.trim());
  const totalH = lines.length * lineHeight;
  let startY = y - totalH / 2 + lineHeight / 2;
  for (const l of lines) {
    ctx.fillText(l, x, startY, maxWidth);
    startY += lineHeight;
  }
}

function createPanelAudio(
  audioCtx: AudioContext,
  dest: MediaStreamAudioDestinationNode,
  panelType: PanelType,
  startTime: number,
) {
  if (panelType === "action") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(dest);
    osc.frequency.setValueAtTime(200, startTime);
    osc.frequency.linearRampToValueAtTime(50, startTime + 0.3);
    gain.gain.setValueAtTime(0.3, startTime);
    gain.gain.linearRampToValueAtTime(0, startTime + 0.35);
    osc.start(startTime);
    osc.stop(startTime + 0.35);
  } else if (panelType === "dialogue") {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, startTime);
    osc.connect(gain);
    gain.connect(dest);
    gain.gain.setValueAtTime(0.15, startTime);
    gain.gain.linearRampToValueAtTime(0, startTime + 0.2);
    osc.start(startTime);
    osc.stop(startTime + 0.25);
  } else if (panelType === "establishing") {
    const bufferSize = audioCtx.sampleRate * 0.4;
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) data[i] = Math.random() * 2 - 1;
    const source = audioCtx.createBufferSource();
    source.buffer = buffer;
    const gain = audioCtx.createGain();
    source.connect(gain);
    gain.connect(dest);
    gain.gain.setValueAtTime(0.1, startTime);
    gain.gain.linearRampToValueAtTime(0, startTime + 0.4);
    source.start(startTime);
    source.stop(startTime + 0.45);
  } else {
    for (let pulse = 0; pulse < 2; pulse++) {
      const t = startTime + pulse * 0.35;
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.frequency.setValueAtTime(60, t);
      osc.connect(gain);
      gain.connect(dest);
      gain.gain.setValueAtTime(0.2, t);
      gain.gain.linearRampToValueAtTime(0, t + 0.18);
      osc.start(t);
      osc.stop(t + 0.2);
    }
  }
}

export async function generateMangaVideo(
  manga: MangaPage,
  options: VideoOptions,
): Promise<Blob> {
  const { panelDuration, transitionDuration, onProgress } = options;
  const panels = manga.panels;

  const canvas = document.createElement("canvas");
  canvas.width = CANVAS_W;
  canvas.height = CANVAS_H;
  const ctx = canvas.getContext("2d")!;

  const AudioContextClass =
    window.AudioContext || (window as any).webkitAudioContext;
  const audioCtx = new AudioContextClass();
  const audioDest = audioCtx.createMediaStreamDestination();

  const drone = audioCtx.createOscillator();
  const droneGain = audioCtx.createGain();
  drone.frequency.value = 80;
  drone.type = "sine";
  droneGain.gain.value = 0.05;
  drone.connect(droneGain);
  droneGain.connect(audioDest);
  drone.start();

  let t = audioCtx.currentTime + 0.1;
  for (const panel of panels) {
    createPanelAudio(audioCtx, audioDest, panel.type, t);
    t += (panelDuration + transitionDuration) / 1000;
  }

  const videoStream = canvas.captureStream(FPS);
  const audioStream = audioDest.stream;
  const combinedStream = new MediaStream([
    ...videoStream.getVideoTracks(),
    ...audioStream.getAudioTracks(),
  ]);

  const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9,opus")
    ? "video/webm;codecs=vp9,opus"
    : "video/webm";

  const recorder = new MediaRecorder(combinedStream, { mimeType });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  recorder.start(100);

  await new Promise<void>((resolve) => {
    let panelIdx = 0;
    const transMs = transitionDuration;
    const holdMs = panelDuration;
    const totalMs = (transMs + holdMs) * panels.length;
    let startTimestamp: number | null = null;

    function render(ts: number) {
      if (!startTimestamp) startTimestamp = ts;
      const elapsed = ts - startTimestamp;

      if (elapsed >= totalMs) {
        const last = panels[panels.length - 1];
        drawPanel(
          ctx,
          last,
          manga,
          1,
          "fade",
          "hold",
          panels.length - 1,
          panels.length,
        );
        onProgress?.(100);
        resolve();
        return;
      }

      panelIdx = Math.floor(elapsed / (transMs + holdMs));
      const panelElapsed = elapsed - panelIdx * (transMs + holdMs);
      const panel = panels[Math.min(panelIdx, panels.length - 1)];
      const trans = pickTransition(panelIdx);

      if (panelElapsed < transMs) {
        drawPanel(
          ctx,
          panel,
          manga,
          panelElapsed / transMs,
          trans,
          "transition",
          panelIdx,
          panels.length,
        );
      } else {
        drawPanel(ctx, panel, manga, 1, trans, "hold", panelIdx, panels.length);
      }

      onProgress?.(Math.min(99, Math.round((elapsed / totalMs) * 100)));
      requestAnimationFrame(render);
    }

    requestAnimationFrame(render);
  });

  await new Promise<void>((resolve) => {
    recorder.onstop = () => resolve();
    recorder.stop();
  });

  drone.stop();
  await audioCtx.close();

  return new Blob(chunks, { type: mimeType });
}

export function createPreviewRenderer(
  canvas: HTMLCanvasElement,
  manga: MangaPage,
  options: { panelDuration: number; transitionDuration: number; speed: number },
) {
  const W = 640;
  const H = 360;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const { panels } = manga;

  let animFrame: number | null = null;
  let startTimestamp: number | null = null;
  let paused = false;
  let pausedElapsed = 0;
  let pauseStart: number | null = null;
  let currentPanel = 0;

  const transMs = options.transitionDuration / options.speed;
  const holdMs = options.panelDuration / options.speed;
  const totalMs = (transMs + holdMs) * panels.length;

  function renderFrame(elapsed: number) {
    const panelIdx = Math.min(
      Math.floor(elapsed / (transMs + holdMs)),
      panels.length - 1,
    );
    currentPanel = panelIdx;
    const panelElapsed = elapsed - panelIdx * (transMs + holdMs);
    const panel = panels[panelIdx];
    const trans = pickTransition(panelIdx);

    ctx.save();
    ctx.scale(W / CANVAS_W, H / CANVAS_H);

    if (panelElapsed < transMs) {
      drawPanel(
        ctx,
        panel,
        manga,
        panelElapsed / transMs,
        trans,
        "transition",
        panelIdx,
        panels.length,
      );
    } else {
      drawPanel(ctx, panel, manga, 1, trans, "hold", panelIdx, panels.length);
    }
    ctx.restore();
  }

  function tick(ts: number) {
    if (paused) return;
    if (!startTimestamp) startTimestamp = ts - pausedElapsed;
    const elapsed = (ts - startTimestamp) % totalMs;
    renderFrame(elapsed);
    animFrame = requestAnimationFrame(tick);
  }

  function start() {
    paused = false;
    if (animFrame !== null) cancelAnimationFrame(animFrame);
    animFrame = requestAnimationFrame(tick);
  }

  function pause() {
    paused = true;
    pauseStart = performance.now();
    if (animFrame !== null) cancelAnimationFrame(animFrame);
  }

  function resume() {
    if (pauseStart !== null) {
      pausedElapsed += performance.now() - pauseStart;
      pauseStart = null;
    }
    paused = false;
    animFrame = requestAnimationFrame(tick);
  }

  function stop() {
    paused = true;
    if (animFrame !== null) cancelAnimationFrame(animFrame);
    animFrame = null;
  }

  function getProgress(): number {
    if (!startTimestamp) return 0;
    const elapsed =
      (performance.now() - startTimestamp + pausedElapsed) % totalMs;
    return elapsed / totalMs;
  }

  function getCurrentPanel(): number {
    return currentPanel;
  }

  return { start, pause, resume, stop, getProgress, getCurrentPanel };
}
