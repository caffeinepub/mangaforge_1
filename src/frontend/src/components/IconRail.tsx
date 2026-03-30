import { Home, Image, Pencil, Settings, Users } from "lucide-react";
import type { NavSection } from "../App";

interface IconRailProps {
  activeSection: NavSection;
  onNavigate: (section: NavSection) => void;
}

const railItems: {
  id: NavSection | null;
  icon: React.ElementType;
  label: string;
}[] = [
  { id: "home", icon: Home, label: "Home" },
  { id: "creator", icon: Pencil, label: "Creator" },
  { id: "gallery", icon: Image, label: "Gallery" },
  { id: null, icon: Users, label: "Community" },
  { id: null, icon: Settings, label: "Settings" },
];

export default function IconRail({ activeSection, onNavigate }: IconRailProps) {
  return (
    <aside
      className="fixed left-0 top-16 bottom-0 w-14 flex flex-col items-center pt-4 gap-1 border-r border-border z-40"
      style={{ background: "oklch(0.13 0.006 240)" }}
    >
      {railItems.map((item) => (
        <button
          key={item.label}
          type="button"
          title={item.label}
          disabled={!item.id}
          onClick={() => item.id && onNavigate(item.id)}
          data-ocid={`rail.${item.label.toLowerCase()}.link`}
          className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all ${
            item.id && activeSection === item.id
              ? "bg-primary/15 text-primary"
              : item.id
                ? "text-muted-foreground hover:text-foreground hover:bg-muted/40"
                : "text-muted-foreground/40 cursor-not-allowed"
          }`}
        >
          <item.icon
            className="w-4.5 h-4.5"
            strokeWidth={item.id && activeSection === item.id ? 2.5 : 1.8}
          />
        </button>
      ))}
    </aside>
  );
}
