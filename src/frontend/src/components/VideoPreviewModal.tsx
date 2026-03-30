import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Download, Loader2, Pause, Play, Video, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  createPreviewRenderer,
  generateMangaVideo,
} from "../utils/MangaVideoGenerator";
import type { MangaPage } from "../utils/mangaGenerator";

interface Props {
  manga: MangaPage | null;
  open: boolean;
  onClose: () => void;
}

const PANEL_TYPE_COLORS: Record<string, string> = {
  establishing: "#c8e6c9",
  action: "#ffe0b2",
  dialogue: "#bbdefb",
  closeup: "#f8bbd9",
  reaction: "#e1bee7",
};

const SPEED_OPTIONS = [0.5, 1, 1.5, 2];

const PANEL_DURATION = 3000;
const TRANSITION_DURATION = 600;

export default function VideoPreviewModal({ manga, open, onClose }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<ReturnType<typeof createPreviewRenderer> | null>(
    null,
  );
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const isPlayingRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [currentPanel, setCurrentPanel] = useState(0);
  const [speed, setSpeed] = useState(1);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  const clearTracking = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startTracking = useCallback(() => {
    clearTracking();
    intervalRef.current = setInterval(() => {
      const r = rendererRef.current;
      if (r) {
        setProgress(Math.round(r.getProgress() * 100));
        setCurrentPanel(r.getCurrentPanel());
      }
    }, 100);
  }, [clearTracking]);

  // Rebuild renderer when open/manga/speed changes
  useEffect(() => {
    if (!open || !manga || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const renderer = createPreviewRenderer(canvas, manga, {
      panelDuration: PANEL_DURATION,
      transitionDuration: TRANSITION_DURATION,
      speed,
    });
    rendererRef.current = renderer;

    if (isPlayingRef.current || !isPlayingRef.current) {
      // Always start on open
      renderer.start();
      isPlayingRef.current = true;
      setIsPlaying(true);
      startTracking();
    }

    return () => {
      renderer.stop();
      clearTracking();
      rendererRef.current = null;
    };
  }, [open, manga, speed, startTracking, clearTracking]);

  const togglePlayPause = useCallback(() => {
    const r = rendererRef.current;
    if (!r) return;
    if (isPlayingRef.current) {
      r.pause();
      clearTracking();
      isPlayingRef.current = false;
      setIsPlaying(false);
    } else {
      r.resume();
      startTracking();
      isPlayingRef.current = true;
      setIsPlaying(true);
    }
  }, [clearTracking, startTracking]);

  const handleExport = useCallback(async () => {
    if (!manga) return;
    setIsExporting(true);
    setExportProgress(0);
    try {
      const blob = await generateMangaVideo(manga, {
        panelDuration: PANEL_DURATION,
        transitionDuration: TRANSITION_DURATION,
        onProgress: (pct) => setExportProgress(pct),
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${manga.title.replace(/\s+/g, "-").toLowerCase()}-4k.webm`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success("4K video downloaded!");
    } catch (err) {
      toast.error("Video export failed. Please try again.");
      console.error(err);
    } finally {
      setIsExporting(false);
      setExportProgress(0);
    }
  }, [manga]);

  const handleClose = useCallback(() => {
    rendererRef.current?.stop();
    clearTracking();
    isPlayingRef.current = false;
    setIsPlaying(false);
    setProgress(0);
    setCurrentPanel(0);
    onClose();
  }, [onClose, clearTracking]);

  if (!manga) return null;

  return (
    <Dialog open={open} onOpenChange={(v) => !v && handleClose()}>
      <DialogContent
        className="max-w-3xl w-full bg-card border-border p-0 overflow-hidden"
        data-ocid="video_modal.dialog"
      >
        <DialogHeader className="px-6 pt-5 pb-4 border-b border-border">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Video className="w-5 h-5 text-purple-400" />
              <DialogTitle className="text-foreground font-display font-bold text-lg">
                Manga Video Generator
              </DialogTitle>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="w-8 h-8 text-muted-foreground hover:text-foreground"
              onClick={handleClose}
              data-ocid="video_modal.close_button"
            >
              <X className="w-4 h-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="px-6 py-5 space-y-5">
          {/* Preview canvas */}
          <div className="relative rounded-xl overflow-hidden border border-border bg-black">
            <canvas
              ref={canvasRef}
              className="w-full block"
              style={{ aspectRatio: "16/9" }}
              data-ocid="video_modal.canvas_target"
            />
            <div className="absolute bottom-3 left-3 flex items-center gap-3">
              <Button
                size="icon"
                variant="secondary"
                className="w-9 h-9 bg-black/60 hover:bg-black/80 border border-white/20 text-white"
                onClick={togglePlayPause}
                data-ocid="video_modal.toggle"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4" />
                ) : (
                  <Play className="w-4 h-4" />
                )}
              </Button>
              <div className="flex-1 min-w-[160px]">
                <Progress
                  value={progress}
                  className="h-1.5 bg-white/20"
                  data-ocid="video_modal.loading_state"
                />
              </div>
              <span className="text-white/70 text-xs">{progress}%</span>
            </div>
          </div>

          {/* Panel thumbnails */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Panels
            </p>
            <div className="flex gap-2 flex-wrap">
              {manga.panels.map((panel, idx) => (
                <div
                  key={panel.id}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-semibold transition-all"
                  style={{
                    backgroundColor:
                      PANEL_TYPE_COLORS[panel.type] +
                      (currentPanel === idx ? "ff" : "55"),
                    borderColor:
                      PANEL_TYPE_COLORS[panel.type] +
                      (currentPanel === idx ? "ff" : "44"),
                    color: currentPanel === idx ? "#0B0B0B" : "#555",
                    transform:
                      currentPanel === idx ? "scale(1.05)" : "scale(1)",
                  }}
                  data-ocid={`video_modal.item.${idx + 1}`}
                >
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: PANEL_TYPE_COLORS[panel.type] }}
                  />
                  {idx + 1}. {panel.type}
                </div>
              ))}
            </div>
          </div>

          {/* Speed selector */}
          <div className="flex items-center gap-4">
            <span className="text-sm font-semibold text-foreground">
              Speed:
            </span>
            <div className="flex gap-2">
              {SPEED_OPTIONS.map((s) => (
                <Button
                  key={s}
                  variant={speed === s ? "default" : "outline"}
                  size="sm"
                  className={`text-xs px-3 py-1 h-7 ${
                    speed === s
                      ? "bg-purple-500 text-white border-purple-500"
                      : "border-border text-muted-foreground hover:border-purple-400/50"
                  }`}
                  onClick={() => setSpeed(s)}
                  data-ocid="video_modal.toggle"
                >
                  {s}x
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-border gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={handleClose}
            className="border-border text-muted-foreground hover:text-foreground"
            data-ocid="video_modal.cancel_button"
          >
            Cancel
          </Button>

          <Button
            size="sm"
            onClick={handleExport}
            disabled={isExporting}
            className="bg-purple-600 hover:bg-purple-500 text-white font-bold gap-2 min-w-[180px] relative overflow-hidden"
            data-ocid="video_modal.primary_button"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Exporting {exportProgress}%
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Export 4K Video
              </>
            )}
            {isExporting && (
              <div
                className="absolute inset-0 bg-purple-400/30 pointer-events-none"
                style={{
                  width: `${exportProgress}%`,
                  transition: "width 0.3s",
                }}
              />
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
