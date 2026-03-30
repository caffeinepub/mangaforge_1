import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Download,
  Edit3,
  FileText,
  Loader2,
  Palette,
  Sparkles,
  Type,
  Video,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { toast } from "sonner";
import { v4 as uuidv4 } from "uuid";
import CreatorToolsSidebar from "../components/CreatorToolsSidebar";
import MangaPageComponent from "../components/MangaPage";
import VideoPreviewModal from "../components/VideoPreviewModal";
import {
  useGetRecentMangaCreations,
  useSaveMangaCreation,
} from "../hooks/useQueries";
import {
  type MangaPage,
  type TextStyle,
  generateMangaPage,
} from "../utils/mangaGenerator";

export default function CreatorPage() {
  const [prompt, setPrompt] = useState("");
  const [manga, setManga] = useState<MangaPage | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [styleIntensity, setStyleIntensity] = useState(6);
  const [panelDensity, setPanelDensity] = useState(4);
  const [textStyle, setTextStyle] = useState<TextStyle>("Classic");
  const [isDownloading, setIsDownloading] = useState(false);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  const mangaPageRef = useRef<HTMLDivElement>(null);
  const { data: recentCreations = [] } = useGetRecentMangaCreations();
  const saveMutation = useSaveMangaCreation();

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt first!");
      return;
    }
    setIsGenerating(true);
    await new Promise((res) => setTimeout(res, 900));
    const page = generateMangaPage(
      prompt,
      panelDensity,
      styleIntensity,
      textStyle,
    );
    setManga(page);
    setIsGenerating(false);
    toast.success("Manga page generated!");

    const id = uuidv4();
    saveMutation.mutate({
      id,
      promptText: prompt,
      panelCount: BigInt(panelDensity),
    });
  }, [prompt, panelDensity, styleIntensity, textStyle, saveMutation]);

  const handleDownloadPNG = useCallback(async () => {
    if (!manga || !mangaPageRef.current) return;
    setIsDownloading(true);
    try {
      const html2canvas = (await import("html2canvas")).default;
      const canvas = await html2canvas(mangaPageRef.current, {
        scale: 4,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });
      const link = document.createElement("a");
      link.download = `${manga.title.replace(/\s+/g, "-").toLowerCase()}-4k.png`;
      link.href = canvas.toDataURL("image/png", 1.0);
      link.click();
      toast.success("4K PNG downloaded!");
    } catch (err) {
      toast.error("Download failed. Please try again.");
      console.error(err);
    } finally {
      setIsDownloading(false);
    }
  }, [manga]);

  const handleDownloadPDF = useCallback(async () => {
    if (!manga || !mangaPageRef.current) return;
    setIsDownloading(true);
    try {
      const [html2canvasModule, jsPDFModule] = await Promise.all([
        import("html2canvas"),
        import("jspdf"),
      ]);
      const html2canvas = html2canvasModule.default;
      const { jsPDF } = jsPDFModule;

      const canvas = await html2canvas(mangaPageRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      });
      const imgData = canvas.toDataURL("image/jpeg", 0.95);
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });
      const pdfW = pdf.internal.pageSize.getWidth();
      const pdfH = pdf.internal.pageSize.getHeight();
      const imgRatio = canvas.width / canvas.height;
      let drawW = pdfW;
      let drawH = pdfW / imgRatio;
      if (drawH > pdfH) {
        drawH = pdfH;
        drawW = pdfH * imgRatio;
      }
      const offsetX = (pdfW - drawW) / 2;
      const offsetY = (pdfH - drawH) / 2;
      pdf.addImage(imgData, "JPEG", offsetX, offsetY, drawW, drawH);
      pdf.save(`${manga.title.replace(/\s+/g, "-").toLowerCase()}.pdf`);
      toast.success("PDF downloaded!");
    } catch (err) {
      toast.error("PDF download failed.");
      console.error(err);
    } finally {
      setIsDownloading(false);
    }
  }, [manga]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleGenerate();
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-[1200px] mx-auto px-6 py-8">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <span className="text-[11px] uppercase tracking-widest text-primary font-semibold mb-2 block">
            ✦ AI-Powered Manga Creator
          </span>
          <h1 className="font-display font-extrabold text-4xl md:text-5xl text-foreground leading-tight mb-3">
            Turn Your Story Into <span className="text-primary">Manga</span>
          </h1>
          <p className="text-muted-foreground text-base max-w-xl">
            Describe any scene, character, or story idea — our engine transforms
            it into a complete manga page with panels, dialogue, and dynamic
            artwork.
          </p>
        </motion.div>

        {/* Prompt input card */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="rounded-xl border border-border bg-card p-5 mb-8 shadow-card"
        >
          <div className="flex flex-col md:flex-row gap-4 items-end">
            <div className="flex-1">
              <label
                htmlFor="manga-prompt"
                className="text-sm font-semibold text-foreground block mb-2"
              >
                Describe your manga story
              </label>
              <Textarea
                placeholder="e.g. A young samurai named Ryu battles a shadow demon in an ancient forest while uncovering the truth about his past..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                rows={3}
                className="resize-none bg-background/60 border-border text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:ring-primary/20"
                id="manga-prompt"
                data-ocid="creator.prompt.textarea"
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Tip: Press Ctrl+Enter to generate
              </p>
            </div>
            <Button
              size="lg"
              onClick={handleGenerate}
              disabled={isGenerating || !prompt.trim()}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-base px-8 h-12 rounded-xl gap-2 whitespace-nowrap shadow-lg shadow-primary/20"
              data-ocid="creator.generate.primary_button"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" /> Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" /> Generate Manga Page
                </>
              )}
            </Button>
          </div>
        </motion.div>

        {/* Results area */}
        <AnimatePresence mode="wait">
          {(manga || isGenerating) && (
            <motion.div
              key="results"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col lg:flex-row gap-6"
            >
              {/* Manga preview - left ~70% */}
              <div className="flex-1 lg:w-[70%] min-w-0">
                <div className="rounded-xl border border-border bg-card overflow-hidden shadow-card">
                  {/* Preview header */}
                  <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 rounded-full bg-primary" />
                      <span className="text-sm font-semibold text-foreground">
                        {manga?.title || "Generating..."}
                      </span>
                      {manga && (
                        <Badge
                          variant="outline"
                          className="text-[10px] border-primary/40 text-primary"
                        >
                          {manga.genre}
                        </Badge>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {manga && (
                        <Badge variant="secondary" className="text-[10px]">
                          {manga.panels.length} panels
                        </Badge>
                      )}
                    </div>
                  </div>

                  {/* Manga page */}
                  <div
                    className="p-4 bg-[#1a1a1a]"
                    data-ocid="creator.canvas_target"
                  >
                    {isGenerating ? (
                      <div
                        className="generating-shimmer relative rounded-lg overflow-hidden bg-card"
                        style={{
                          aspectRatio: "3/4",
                          maxWidth: "500px",
                          margin: "0 auto",
                        }}
                        data-ocid="creator.loading_state"
                      >
                        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4">
                          <div className="w-16 h-16 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                          <p className="text-muted-foreground text-sm font-medium">
                            Crafting your manga...
                          </p>
                          <p className="text-muted-foreground/50 text-xs">
                            Generating panels, dialogue & artwork
                          </p>
                        </div>
                      </div>
                    ) : manga ? (
                      <div className="max-w-[560px] mx-auto">
                        <MangaPageComponent
                          ref={mangaPageRef}
                          manga={manga}
                          styleIntensity={styleIntensity}
                          textStyle={textStyle}
                        />
                      </div>
                    ) : null}
                  </div>

                  {/* Action toolbar */}
                  {manga && !isGenerating && (
                    <div className="flex items-center gap-2 px-4 py-3 border-t border-border flex-wrap">
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 text-xs border-border hover:border-primary/50"
                        data-ocid="creator.edit_panels.button"
                        onClick={() => toast.info("Panel editor coming soon!")}
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit Panels
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 text-xs border-border hover:border-primary/50"
                        data-ocid="creator.add_text.button"
                        onClick={() => toast.info("Text editor coming soon!")}
                      >
                        <Type className="w-3.5 h-3.5" /> Add Text
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 text-xs border-border hover:border-primary/50"
                        data-ocid="creator.change_style.button"
                        onClick={() => {
                          if (manga) {
                            const regen = generateMangaPage(
                              prompt,
                              panelDensity,
                              styleIntensity,
                              textStyle,
                            );
                            setManga(regen);
                            toast.success("Style refreshed!");
                          }
                        }}
                      >
                        <Palette className="w-3.5 h-3.5" /> Change Style
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 text-xs text-purple-400 border-purple-400/40 hover:border-purple-400"
                        data-ocid="creator.generate_video.button"
                        onClick={() => setVideoModalOpen(true)}
                      >
                        <Video className="w-3.5 h-3.5" /> Generate Video
                      </Button>
                      <div className="ml-auto flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleDownloadPDF}
                          disabled={isDownloading}
                          className="gap-1.5 text-xs border-border hover:border-primary/50"
                          data-ocid="creator.download_pdf.button"
                        >
                          {isDownloading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <FileText className="w-3.5 h-3.5" />
                          )}
                          Download PDF
                        </Button>
                        <Button
                          size="sm"
                          onClick={handleDownloadPNG}
                          disabled={isDownloading}
                          className="gap-1.5 text-xs bg-primary text-primary-foreground hover:bg-primary/90 font-bold"
                          data-ocid="creator.download_4k.primary_button"
                        >
                          {isDownloading ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Download className="w-3.5 h-3.5" />
                          )}
                          Download PNG (4K)
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Creator tools sidebar - right ~30% */}
              <div className="lg:w-[30%] w-full">
                <div className="rounded-xl border border-border bg-card shadow-card h-fit sticky top-20">
                  <CreatorToolsSidebar
                    styleIntensity={styleIntensity}
                    panelDensity={panelDensity}
                    textStyle={textStyle}
                    onStyleIntensityChange={setStyleIntensity}
                    onPanelDensityChange={setPanelDensity}
                    onTextStyleChange={setTextStyle}
                    recentCreations={recentCreations}
                    onLoadCreation={(m, p, pc) => {
                      setManga(m);
                      setPrompt(p);
                      setPanelDensity(pc);
                    }}
                  />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Empty state */}
        {!manga && !isGenerating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-center py-20"
            data-ocid="creator.empty_state"
          >
            <div className="w-20 h-20 rounded-2xl bg-card border border-border flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-foreground mb-2 font-display">
              Ready to Create
            </h3>
            <p className="text-muted-foreground text-sm max-w-sm mx-auto">
              Enter a story prompt above and click Generate to create your first
              manga page.
            </p>
          </motion.div>
        )}
      </div>

      {/* Footer */}
      <footer className="border-t border-border mt-16 py-6 px-6">
        <div className="max-w-[1200px] mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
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

      {/* Video Preview Modal */}
      <VideoPreviewModal
        manga={manga}
        open={videoModalOpen}
        onClose={() => setVideoModalOpen(false)}
      />
    </div>
  );
}
