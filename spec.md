# MangaForge - Video Generation Feature

## Current State
MangaForge is a prompt-to-manga creator with:
- CreatorPage.tsx: main page with prompt input, manga generation, PNG/PDF download
- MangaPage.tsx / MangaPanel.tsx: SVG/CSS manga panel rendering
- mangaGenerator.ts: story arc and panel content generation
- CreatorToolsSidebar.tsx: style/panel controls
- No video generation exists

## Requested Changes (Diff)

### Add
- `MangaVideoGenerator.ts` utility: uses Canvas API + Web Audio API + MediaRecorder to produce an animated video from manga panels
  - Renders each panel frame-by-frame onto a 3840x2160 (4K) canvas
  - Transitions between panels: cinematic slide-in, zoom, and fade effects (cycle through types)
  - Audio track: synthesized/procedural background music (oscillator-based ambient tone) + per-panel sound effects (impact/whoosh using Web Audio API)
  - Outputs a Blob via MediaRecorder as video/webm (MP4-compatible via muxing, or webm download)
  - Configurable panel duration (default 3s per panel) and transition duration (0.5s)
- `VideoPreviewModal.tsx` component: modal dialog with:
  - Canvas-based in-browser preview player (play/pause, progress bar, panel timeline scrubber)
  - Speed control (0.5x, 1x, 1.5x, 2x)
  - "Generate 4K Video" button that triggers recording + download
  - Progress indicator during recording
- Add "Generate Video" button to CreatorPage action toolbar (next to download buttons)
- Video export format: WebM (universally supported in-browser, no server needed); filename includes manga title

### Modify
- `CreatorPage.tsx`: import and wire up VideoPreviewModal, add "Generate Video" button to action toolbar

### Remove
- Nothing removed

## Implementation Plan
1. Create `src/frontend/src/utils/MangaVideoGenerator.ts`:
   - `generateMangaVideo(panels, mangaTitle, options)` async function
   - Panel rendering: draw each panel's SVG artwork, dialogue, title onto a 4K canvas
   - Transition animations: slide (translate X), zoom (scale from center), fade (alpha)
   - Audio: Web Audio API - ambient drone + per-panel SFX (action=impact, dialogue=soft tone, closeup=silence+heartbeat)
   - MediaRecorder captures canvas stream + audio destination at highest quality
   - Returns Promise<Blob>
2. Create `src/frontend/src/components/VideoPreviewModal.tsx`:
   - Dialog wrapper using shadcn Dialog
   - Canvas preview at scaled-down resolution (1280x720 preview, 4K for export)
   - Play/pause controls, progress bar, panel thumbnails row
   - Speed selector
   - Export button with loading state + progress %
3. Update `CreatorPage.tsx`:
   - Add Video icon button "Generate Video" to action toolbar
   - onClick opens VideoPreviewModal with current manga panels
