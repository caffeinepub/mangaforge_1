import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, Layers, RefreshCw, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { toast } from "sonner";
import type { NavSection } from "../App";
import {
  formatTimeAgo,
  useDeleteMangaCreation,
  useGetRecentMangaCreations,
} from "../hooks/useQueries";
import { generateMangaPage } from "../utils/mangaGenerator";

interface GalleryPageProps {
  onNavigate: (section: NavSection) => void;
}

export default function GalleryPage({ onNavigate }: GalleryPageProps) {
  const { data: creations = [], isLoading } = useGetRecentMangaCreations();
  const deleteMutation = useDeleteMangaCreation();

  const handleRegenerate = (promptText: string) => {
    onNavigate("creator");
    // Store in sessionStorage to pre-fill creator
    sessionStorage.setItem("mangaforge_prompt", promptText);
    toast.success("Opening creator with your prompt!");
  };

  const handleDelete = (id: string) => {
    deleteMutation.mutate(id);
    toast.success("Deleted from gallery");
  };

  // Sample gallery items for initial load
  const sampleItems = [
    {
      promptText: "A lone samurai confronts his shadow self in a moonlit dojo",
      panelCount: BigInt(4),
      timestamp: BigInt(Date.now() - 3600000) * BigInt(1_000_000),
    },
    {
      promptText:
        "Rival hackers race to stop a rogue AI from erasing all memories",
      panelCount: BigInt(6),
      timestamp: BigInt(Date.now() - 7200000) * BigInt(1_000_000),
    },
    {
      promptText:
        "A chef's ghost haunts the kitchen trying to pass down the final recipe",
      panelCount: BigInt(5),
      timestamp: BigInt(Date.now() - 86400000) * BigInt(1_000_000),
    },
    {
      promptText:
        "Two childhood rivals reunite at the national kendo championships",
      panelCount: BigInt(4),
      timestamp: BigInt(Date.now() - 172800000) * BigInt(1_000_000),
    },
    {
      promptText:
        "A detective follows a trail of rose petals to an impossible crime",
      panelCount: BigInt(5),
      timestamp: BigInt(Date.now() - 259200000) * BigInt(1_000_000),
    },
    {
      promptText: "A shy girl discovers she can talk to ancient forest spirits",
      panelCount: BigInt(4),
      timestamp: BigInt(Date.now() - 345600000) * BigInt(1_000_000),
    },
  ];

  const displayItems = creations.length > 0 ? creations : sampleItems;

  return (
    <div className="min-h-screen">
      <div className="max-w-[1200px] mx-auto px-6 py-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <span className="text-[11px] uppercase tracking-widest text-primary font-semibold mb-2 block">
            ✦ Manga Gallery
          </span>
          <h1 className="font-display font-extrabold text-4xl text-foreground mb-2">
            Your Creations
          </h1>
          <p className="text-muted-foreground">
            Browse and manage all your generated manga pages.
          </p>
        </motion.div>

        {isLoading ? (
          <div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            data-ocid="gallery.loading_state"
          >
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className="rounded-xl border border-border bg-card overflow-hidden"
              >
                <Skeleton className="aspect-[3/4] w-full" />
                <div className="p-4 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : displayItems.length === 0 ? (
          <div className="text-center py-20" data-ocid="gallery.empty_state">
            <div className="w-16 h-16 rounded-2xl bg-card border border-border flex items-center justify-center mx-auto mb-4">
              <Layers className="w-7 h-7 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2">
              No creations yet
            </h3>
            <p className="text-muted-foreground text-sm mb-4">
              Create your first manga to see it here.
            </p>
            <Button
              onClick={() => onNavigate("creator")}
              className="bg-primary text-primary-foreground"
              data-ocid="gallery.create.primary_button"
            >
              Start Creating
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {displayItems.map((creation, idx) => {
              const manga = generateMangaPage(
                creation.promptText,
                Number(creation.panelCount),
                5,
                "Classic",
              );
              return (
                <motion.div
                  key={`${creation.promptText.substring(0, 15)}-${idx}`}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.06 }}
                  className="group rounded-xl border border-border bg-card overflow-hidden shadow-card hover:border-primary/40 transition-colors"
                  data-ocid={`gallery.item.${idx + 1}`}
                >
                  {/* Mini manga preview */}
                  <div className="bg-white p-3 aspect-[3/4] relative">
                    <div
                      className="w-full h-full grid gap-1"
                      style={{
                        gridTemplateColumns: "1fr 1fr",
                        gridTemplateRows:
                          manga.panels.length > 4
                            ? "1fr 1fr 1fr"
                            : "1.5fr 1fr 1fr",
                      }}
                    >
                      {manga.panels.slice(0, 6).map((panel, pi) => {
                        const isWide =
                          pi === 0 || (pi === 2 && manga.panels.length <= 4);
                        return (
                          <div
                            key={panel.id}
                            className="border-2 border-manga-ink overflow-hidden bg-gray-50"
                            style={isWide ? { gridColumn: "1 / 3" } : {}}
                          >
                            <div className="w-full h-full flex items-center justify-center">
                              <span className="text-[8px] font-bold text-gray-400 uppercase">
                                {panel.type}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    {/* Hover overlay */}
                    <div className="absolute inset-0 bg-background/70 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleRegenerate(creation.promptText)}
                        className="bg-primary text-primary-foreground text-xs h-8 gap-1.5"
                        data-ocid={`gallery.regenerate.button.${idx + 1}`}
                      >
                        <RefreshCw className="w-3 h-3" /> Recreate
                      </Button>
                    </div>
                  </div>
                  <div className="p-4">
                    <p className="text-sm font-medium text-foreground line-clamp-2 mb-2 leading-snug">
                      {creation.promptText}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1">
                          <Layers className="w-3 h-3 text-muted-foreground" />
                          <span className="text-[11px] text-muted-foreground">
                            {Number(creation.panelCount)} panels
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-muted-foreground" />
                          <span className="text-[11px] text-muted-foreground">
                            {formatTimeAgo(creation.timestamp)}
                          </span>
                        </div>
                      </div>
                      <Badge
                        variant="outline"
                        className="text-[10px] border-primary/30 text-primary"
                      >
                        {manga.genre}
                      </Badge>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 text-xs h-7 border-border hover:border-primary/50"
                        onClick={() => handleRegenerate(creation.promptText)}
                        data-ocid={`gallery.open.button.${idx + 1}`}
                      >
                        Open in Creator
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="w-7 h-7 text-destructive hover:bg-destructive/10"
                        onClick={() => handleDelete(idx.toString())}
                        data-ocid={`gallery.delete_button.${idx + 1}`}
                      >
                        <Trash2 className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <footer className="border-t border-border mt-16 py-6 px-6">
        <div className="max-w-[1200px] mx-auto text-center">
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()}. Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </footer>
    </div>
  );
}
