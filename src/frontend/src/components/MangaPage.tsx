import { forwardRef } from "react";
import type {
  MangaPage as MangaPageType,
  TextStyle,
} from "../utils/mangaGenerator";
import MangaPanel from "./MangaPanel";

interface MangaPageProps {
  manga: MangaPageType;
  styleIntensity: number;
  textStyle: TextStyle;
}

const MangaPage = forwardRef<HTMLDivElement, MangaPageProps>(
  ({ manga, styleIntensity, textStyle }, ref) => {
    const panels = manga.panels;

    // Build a dynamic grid layout based on panel types and colSpans
    // Use CSS grid with named areas for variety
    const getGridLayout = () => {
      if (panels.length === 4) {
        // Wide establishing + 3 smaller
        return {
          gridTemplateColumns: "1fr 1fr",
          gridTemplateRows: "280px 200px 200px",
          areas: [
            { colStart: 1, colEnd: 3, rowStart: 1, rowEnd: 2 }, // panel 0 - wide
            { colStart: 1, colEnd: 2, rowStart: 2, rowEnd: 3 }, // panel 1
            { colStart: 2, colEnd: 3, rowStart: 2, rowEnd: 3 }, // panel 2
            { colStart: 1, colEnd: 3, rowStart: 3, rowEnd: 4 }, // panel 3 - wide
          ],
        };
      }
      if (panels.length === 5) {
        return {
          gridTemplateColumns: "1fr 1fr 1fr",
          gridTemplateRows: "260px 220px 220px",
          areas: [
            { colStart: 1, colEnd: 3, rowStart: 1, rowEnd: 2 },
            { colStart: 3, colEnd: 4, rowStart: 1, rowEnd: 2 },
            { colStart: 1, colEnd: 2, rowStart: 2, rowEnd: 3 },
            { colStart: 2, colEnd: 4, rowStart: 2, rowEnd: 3 },
            { colStart: 1, colEnd: 4, rowStart: 3, rowEnd: 4 },
          ],
        };
      }
      // 6 panels - 3x2 grid
      return {
        gridTemplateColumns: "1fr 1fr 1fr",
        gridTemplateRows: "240px 240px 220px",
        areas: [
          { colStart: 1, colEnd: 3, rowStart: 1, rowEnd: 2 },
          { colStart: 3, colEnd: 4, rowStart: 1, rowEnd: 2 },
          { colStart: 1, colEnd: 2, rowStart: 2, rowEnd: 3 },
          { colStart: 2, colEnd: 4, rowStart: 2, rowEnd: 3 },
          { colStart: 1, colEnd: 2, rowStart: 3, rowEnd: 4 },
          { colStart: 2, colEnd: 4, rowStart: 3, rowEnd: 4 },
        ],
      };
    };

    const layout = getGridLayout();

    return (
      <div
        ref={ref}
        id="manga-page"
        style={{
          background: "#FFFFFF",
          padding: "12px",
          display: "grid",
          gridTemplateColumns: layout.gridTemplateColumns,
          gridTemplateRows: layout.gridTemplateRows,
          gap: "6px",
          width: "100%",
          boxSizing: "border-box",
          position: "relative",
          fontFamily: "'Plus Jakarta Sans', sans-serif",
        }}
      >
        {/* Manga title bar */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "6px",
            background: "#0B0B0B",
            zIndex: 10,
          }}
        />

        {panels.map((panel, idx) => {
          const area = layout.areas[idx];
          if (!area) return null;
          return (
            <div
              key={panel.id}
              style={{
                gridColumn: `${area.colStart} / ${area.colEnd}`,
                gridRow: `${area.rowStart} / ${area.rowEnd}`,
                border: "3px solid #0B0B0B",
                overflow: "hidden",
                background: "#fff",
                position: "relative",
              }}
            >
              <MangaPanel
                panel={panel}
                styleIntensity={styleIntensity}
                textStyle={textStyle}
              />
            </div>
          );
        })}
      </div>
    );
  },
);

MangaPage.displayName = "MangaPage";
export default MangaPage;
