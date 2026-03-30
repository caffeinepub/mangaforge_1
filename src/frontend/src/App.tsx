import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import Header from "./components/Header";
import IconRail from "./components/IconRail";
import CreatorPage from "./pages/CreatorPage";
import GalleryPage from "./pages/GalleryPage";
import HomePage from "./pages/HomePage";

export type NavSection = "home" | "creator" | "gallery";

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>("creator");

  return (
    <div className="min-h-screen bg-background flex flex-col dark">
      <Header activeSection={activeSection} onNavigate={setActiveSection} />
      <div className="flex flex-1 pt-16">
        <IconRail activeSection={activeSection} onNavigate={setActiveSection} />
        <main className="flex-1 ml-14 overflow-x-hidden">
          {activeSection === "home" && (
            <HomePage onNavigate={setActiveSection} />
          )}
          {activeSection === "creator" && <CreatorPage />}
          {activeSection === "gallery" && (
            <GalleryPage onNavigate={setActiveSection} />
          )}
        </main>
      </div>
      <Toaster richColors position="top-right" />
    </div>
  );
}
