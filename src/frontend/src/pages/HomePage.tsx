import { Button } from "@/components/ui/button";
import { ArrowRight, Download, Layers, Sparkles, Zap } from "lucide-react";
import { motion } from "motion/react";
import type { NavSection } from "../App";

interface HomePageProps {
  onNavigate: (section: NavSection) => void;
}

const features = [
  {
    icon: Sparkles,
    title: "Prompt to Panels",
    desc: "Just describe your story. Our AI engine breaks it into dynamic scenes with proper story arcs.",
  },
  {
    icon: Layers,
    title: "Rich Panel Artwork",
    desc: "Auto-generated speed lines, halftone shading, speech bubbles, and dramatic onomatopoeia effects.",
  },
  {
    icon: Zap,
    title: "Fully Customizable",
    desc: "Adjust style intensity, panel count, and text styles with real-time preview updates.",
  },
  {
    icon: Download,
    title: "4K Export",
    desc: "Download your manga as a crisp 4K PNG or A4 landscape PDF — print-ready quality.",
  },
];

const examples = [
  {
    prompt: "A lone samurai confronts his shadow self in a moonlit dojo",
    genre: "Action",
  },
  {
    prompt: "A shy girl discovers she can talk to ancient forest spirits",
    genre: "Fantasy",
  },
  {
    prompt: "Rival hackers race to stop a rogue AI from erasing all memories",
    genre: "Sci-Fi",
  },
  {
    prompt: "A detective follows a trail of rose petals to a impossible crime",
    genre: "Mystery",
  },
  {
    prompt: "Two childhood rivals reunite at the national kendo championships",
    genre: "Sports",
  },
  {
    prompt:
      "A chef's ghost haunts the kitchen trying to pass down the final recipe",
    genre: "Drama",
  },
];

export default function HomePage({ onNavigate }: HomePageProps) {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="max-w-[1200px] mx-auto px-6 py-20">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="max-w-2xl"
        >
          <span className="inline-block text-[11px] uppercase tracking-widest text-primary font-semibold mb-4 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
            ✦ The Manga Forge Is Open
          </span>
          <h1 className="font-display font-extrabold text-5xl md:text-6xl text-foreground leading-[1.05] mb-6">
            Your Story.
            <br />
            Your <span className="text-primary">Manga.</span>
            <br />
            Instantly.
          </h1>
          <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
            Type a single prompt and watch MangaForge transform it into a full
            manga page — complete with panels, dialogue, speed lines, and
            pro-level artwork. No drawing skills required.
          </p>
          <div className="flex items-center gap-3">
            <Button
              size="lg"
              onClick={() => onNavigate("creator")}
              className="bg-primary text-primary-foreground hover:bg-primary/90 font-bold text-base px-8 h-12 rounded-xl gap-2 shadow-lg shadow-primary/20"
              data-ocid="home.create.primary_button"
            >
              <Sparkles className="w-5 h-5" /> Start Creating
            </Button>
            <Button
              variant="ghost"
              size="lg"
              onClick={() => onNavigate("gallery")}
              className="gap-2 text-muted-foreground hover:text-foreground"
              data-ocid="home.gallery.secondary_button"
            >
              View Gallery <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </motion.div>
      </section>

      {/* Features */}
      <section className="max-w-[1200px] mx-auto px-6 pb-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((f, idx) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 + 0.2 }}
              className="rounded-xl border border-border bg-card p-5 shadow-card"
            >
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center mb-3">
                <f.icon className="w-5 h-5 text-primary" />
              </div>
              <h3 className="font-semibold text-foreground text-sm mb-1.5 font-display">
                {f.title}
              </h3>
              <p className="text-muted-foreground text-xs leading-relaxed">
                {f.desc}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Example prompts */}
      <section className="max-w-[1200px] mx-auto px-6 pb-20">
        <div className="mb-6">
          <span className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold">
            Try These
          </span>
          <h2 className="font-display font-bold text-2xl text-foreground mt-1">
            Example Story Prompts
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {examples.map((ex, idx) => (
            <motion.button
              key={ex.prompt}
              type="button"
              onClick={() => onNavigate("creator")}
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: idx * 0.06 + 0.3 }}
              whileHover={{ scale: 1.02 }}
              className="text-left rounded-xl border border-border bg-card p-4 hover:border-primary/50 hover:bg-card/80 transition-colors group shadow-card"
              data-ocid={`home.example.item.${idx + 1}`}
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <span className="text-[10px] font-semibold text-primary uppercase tracking-wider">
                  {ex.genre}
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
              </div>
              <p className="text-sm text-foreground font-medium leading-snug">
                {ex.prompt}
              </p>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-6 px-6">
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
