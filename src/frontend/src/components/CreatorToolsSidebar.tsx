import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Slider } from "@/components/ui/slider";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { Clock, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { MangaCreation } from "../backend.d.ts";
import { formatTimeAgo, useDeleteMangaCreation } from "../hooks/useQueries";
import type { TextStyle } from "../utils/mangaGenerator";
import { generateMangaPage } from "../utils/mangaGenerator";
import type { MangaPage } from "../utils/mangaGenerator";

interface CreatorToolsSidebarProps {
  styleIntensity: number;
  panelDensity: number;
  textStyle: TextStyle;
  onStyleIntensityChange: (v: number) => void;
  onPanelDensityChange: (v: number) => void;
  onTextStyleChange: (v: TextStyle) => void;
  recentCreations: MangaCreation[];
  onLoadCreation: (
    manga: MangaPage,
    prompt: string,
    panelCount: number,
  ) => void;
}

export default function CreatorToolsSidebar({
  styleIntensity,
  panelDensity,
  textStyle,
  onStyleIntensityChange,
  onPanelDensityChange,
  onTextStyleChange,
  recentCreations,
  onLoadCreation,
}: CreatorToolsSidebarProps) {
  const deleteMutation = useDeleteMangaCreation();

  const handleLoad = (creation: MangaCreation) => {
    const count = Number(creation.panelCount);
    const manga = generateMangaPage(
      creation.promptText,
      count,
      styleIntensity,
      textStyle,
    );
    onLoadCreation(manga, creation.promptText, count);
    toast.success("Manga reloaded!");
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
    toast.success("Creation deleted");
  };

  return (
    <div className="flex flex-col gap-5 p-4 h-full overflow-y-auto">
      <div>
        <h3 className="text-sm font-semibold text-foreground mb-4 font-display">
          Creator Tools
        </h3>

        {/* Style Intensity */}
        <div className="mb-5">
          <div className="flex justify-between mb-2">
            <span className="text-xs text-muted-foreground font-medium">
              Style Intensity
            </span>
            <span className="text-xs text-primary font-bold">
              {styleIntensity}
            </span>
          </div>
          <Slider
            min={1}
            max={10}
            step={1}
            value={[styleIntensity]}
            onValueChange={([v]) => onStyleIntensityChange(v)}
            className="[&_[role=slider]]:bg-primary [&_[role=slider]]:border-primary"
            aria-label="Style Intensity"
            data-ocid="tools.style_intensity.input"
          />
          <div className="flex justify-between mt-1">
            <span className="text-[10px] text-muted-foreground">Subtle</span>
            <span className="text-[10px] text-muted-foreground">Intense</span>
          </div>
        </div>

        {/* Panel Density */}
        <div className="mb-5">
          <div className="flex justify-between mb-2">
            <span className="text-xs text-muted-foreground font-medium">
              Panel Density
            </span>
            <span className="text-xs text-primary font-bold">
              {panelDensity}
            </span>
          </div>
          <Slider
            min={4}
            max={6}
            step={1}
            value={[panelDensity]}
            onValueChange={([v]) => onPanelDensityChange(v)}
            className="[&_[role=slider]]:bg-primary [&_[role=slider]]:border-primary"
            aria-label="Panel Density"
            data-ocid="tools.panel_density.input"
          />
          <div className="flex justify-between mt-1">
            <span className="text-[10px] text-muted-foreground">4 panels</span>
            <span className="text-[10px] text-muted-foreground">6 panels</span>
          </div>
        </div>

        {/* Text Style */}
        <div className="mb-2">
          <span className="text-xs text-muted-foreground font-medium block mb-2">
            Text Style
          </span>
          <ToggleGroup
            type="single"
            value={textStyle}
            onValueChange={(v) => v && onTextStyleChange(v as TextStyle)}
            className="justify-start gap-1"
            data-ocid="tools.text_style.toggle"
          >
            {(["Classic", "Modern", "Dramatic"] as TextStyle[]).map((style) => (
              <ToggleGroupItem
                key={style}
                value={style}
                className="text-[11px] h-7 px-2.5 data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
              >
                {style}
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      </div>

      <Separator className="bg-border" />

      {/* Recent Creations */}
      <div>
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">
          Recent Creations
        </h4>
        {recentCreations.length === 0 ? (
          <p
            className="text-xs text-muted-foreground"
            data-ocid="recent.empty_state"
          >
            No creations yet. Generate your first manga!
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            {recentCreations.slice(0, 6).map((creation, idx) => (
              <div
                key={`${creation.promptText.substring(0, 10)}-${idx}`}
                className="group relative rounded-md overflow-hidden border border-border bg-card cursor-pointer hover:border-primary/50 transition-colors"
                data-ocid={`recent.item.${idx + 1}`}
              >
                {/* Thumbnail preview - mini manga grid */}
                <div
                  className="aspect-[3/4] bg-white p-1 grid gap-0.5"
                  style={{
                    gridTemplateColumns: "1fr 1fr",
                    gridTemplateRows: "1fr 1fr",
                  }}
                >
                  {[0, 1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="border border-manga-ink/70 bg-gray-100"
                    />
                  ))}
                </div>
                <div className="p-1.5">
                  <p className="text-[10px] text-foreground font-medium line-clamp-1">
                    {creation.promptText.substring(0, 20)}...
                  </p>
                  <div className="flex items-center gap-1 mt-0.5">
                    <Clock className="w-2.5 h-2.5 text-muted-foreground" />
                    <span className="text-[9px] text-muted-foreground">
                      {formatTimeAgo(creation.timestamp)}
                    </span>
                  </div>
                </div>
                {/* Hover actions */}
                <div className="absolute inset-0 bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1">
                  <Button
                    size="icon"
                    variant="ghost"
                    className="w-6 h-6 text-primary hover:bg-primary/20"
                    onClick={() => handleLoad(creation)}
                    data-ocid={`recent.load.button.${idx + 1}`}
                  >
                    <RefreshCw className="w-3 h-3" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="w-6 h-6 text-destructive hover:bg-destructive/20"
                    onClick={() => handleDelete(idx.toString())}
                    data-ocid={`recent.delete_button.${idx + 1}`}
                  >
                    <Trash2 className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
