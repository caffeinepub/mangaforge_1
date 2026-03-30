import { Button } from "@/components/ui/button";
import { LogIn, Zap } from "lucide-react";
import type { NavSection } from "../App";

interface HeaderProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
}

export default function Header({ activeSection, onNavigate }: HeaderProps) {
  const navLinks: { id: NavSection; label: string }[] = [
    { id: "home", label: "Home" },
    { id: "creator", label: "Creator" },
    { id: "gallery", label: "Gallery" },
  ];

  return (
    <header
      className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 h-16 border-b border-border"
      style={{
        background: "oklch(0.14 0.006 240 / 0.95)",
        backdropFilter: "blur(12px)",
      }}
    >
      {/* Logo */}
      <button
        type="button"
        onClick={() => onNavigate("home")}
        className="flex items-center gap-2 group"
        data-ocid="header.link"
      >
        <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
          <Zap
            className="w-4 h-4 text-primary-foreground"
            fill="currentColor"
          />
        </div>
        <span className="font-display font-800 text-xl text-foreground tracking-tight">
          Manga<span className="text-primary">Forge</span>
        </span>
      </button>

      {/* Nav links */}
      <nav
        className="hidden md:flex items-center gap-1"
        aria-label="Main navigation"
      >
        {navLinks.map((link) => (
          <button
            key={link.id}
            type="button"
            onClick={() => onNavigate(link.id)}
            data-ocid={`nav.${link.id}.link`}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeSection === link.id
                ? "text-primary bg-primary/10"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}
          >
            {link.label}
          </button>
        ))}
      </nav>

      {/* Right side */}
      <div className="flex items-center gap-3">
        <Button
          size="sm"
          className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-semibold gap-2"
          data-ocid="header.login.button"
        >
          <LogIn className="w-3.5 h-3.5" />
          Login / Sign Up
        </Button>
      </div>
    </header>
  );
}
