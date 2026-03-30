export type PanelType =
  | "establishing"
  | "action"
  | "dialogue"
  | "closeup"
  | "reaction";

export type TextStyle = "Classic" | "Modern" | "Dramatic";

export interface MangaPanel {
  id: number;
  type: PanelType;
  scene: string;
  characters: string[];
  background: string;
  dialogue: string;
  speaker?: string;
  thought?: string;
  onomatopoeia?: string;
  colSpan?: number;
  rowSpan?: number;
}

export interface MangaPage {
  title: string;
  panels: MangaPanel[];
  genre: string;
}

const ONOMATOPOEIA: Record<PanelType, string[]> = {
  action: ["BOOM!", "SLASH!", "CRASH!", "BANG!", "WHOOSH!", "CRACK!"],
  establishing: [],
  dialogue: [],
  closeup: ["..."],
  reaction: ["GASP!", "WHOAA!"],
};

const ACTION_WORDS = [
  "fight",
  "battle",
  "attack",
  "destroy",
  "hit",
  "kick",
  "slash",
  "shoot",
  "explode",
  "run",
  "chase",
  "escape",
  "jump",
];
const EMOTION_WORDS = [
  "angry",
  "sad",
  "happy",
  "surprised",
  "shocked",
  "scared",
  "determined",
  "confident",
  "worried",
  "furious",
  "desperate",
];
const LOCATION_WORDS = [
  "forest",
  "city",
  "school",
  "castle",
  "space",
  "ocean",
  "mountain",
  "village",
  "underground",
  "rooftop",
  "arena",
  "cave",
  "temple",
];

function extractKeywords(prompt: string): {
  characters: string[];
  locations: string[];
  actions: string[];
  emotions: string[];
  nouns: string[];
} {
  const lower = prompt.toLowerCase();
  const words = lower.split(/\s+/);

  const actions = words.filter((w) => ACTION_WORDS.some((a) => w.includes(a)));
  const emotions = words.filter((w) =>
    EMOTION_WORDS.some((e) => w.includes(e)),
  );
  const locations = words.filter((w) =>
    LOCATION_WORDS.some((l) => w.includes(l)),
  );

  // Extract potential character names (capitalized words in original)
  const origWords = prompt.split(/\s+/);
  const characters = origWords
    .filter(
      (w) =>
        /^[A-Z][a-z]/.test(w) &&
        w.length > 2 &&
        !LOCATION_WORDS.some((l) => w.toLowerCase().includes(l)),
    )
    .slice(0, 3);

  // Generic characters if none found
  const charList = characters.length > 0 ? characters : ["Hero", "Rival"];

  // Extract interesting nouns
  const commonWords = new Set([
    "the",
    "a",
    "an",
    "and",
    "or",
    "but",
    "in",
    "on",
    "at",
    "to",
    "for",
    "of",
    "with",
    "is",
    "was",
    "are",
    "were",
    "be",
    "been",
    "have",
    "has",
    "had",
    "do",
    "does",
    "did",
    "will",
    "would",
    "could",
    "should",
    "may",
    "might",
    "must",
    "shall",
    "can",
    "this",
    "that",
    "these",
    "those",
    "i",
    "you",
    "he",
    "she",
    "it",
    "we",
    "they",
    "my",
    "your",
    "his",
    "her",
    "its",
    "our",
    "their",
  ]);
  const nouns = words.filter(
    (w) =>
      w.length > 3 &&
      !commonWords.has(w) &&
      !actions.includes(w) &&
      !emotions.includes(w),
  );

  return { characters: charList, locations, actions, emotions, nouns };
}

function generateDialogue(
  _panelType: PanelType,
  _scene: string,
  character: string,
  _keywords: ReturnType<typeof extractKeywords>,
  arc: string,
): string {
  const dialogues: Record<string, string[]> = {
    setup: [
      `"Something doesn't feel right here..."`,
      `"I never expected to find you here."`,
      `"This place... I remember it now."`,
      `"We have to move quickly!"`,
    ],
    conflict: [
      `"You'll never stop me!"`,
      `"This ends NOW!"`,
      `"I won't back down!"`,
      `"Is that all you've got?!"`,
    ],
    climax: [
      `"TAKE THIS!!"`,
      `"No... impossible!"`,
      `"I'll give everything I have!"`,
      `"This power... it's incredible!"`,
    ],
    resolution: [
      `"It's finally over..."`,
      `"We did it."`,
      `"...Thanks. I couldn't have done this alone."`,
      `"Until we meet again."`,
    ],
  };

  const options = dialogues[arc] || dialogues.setup;
  const seed = character.length;
  return options[seed % options.length];
}

function generateScene(
  _panelType: PanelType,
  background: string,
  arc: string,
): string {
  const scenes: Record<PanelType, string[]> = {
    establishing: [
      `A sweeping view of ${background}, tension fills the air`,
      `The ${background} stands silent, foreboding`,
      `Dust settles over the ${background}`,
    ],
    action: [
      `Explosive clash in the ${background}`,
      `Speed and power collide at the ${background}`,
      "A devastating blow lands!",
    ],
    dialogue: [
      `Two figures face each other in the ${background}`,
      `A tense exchange at the ${background}`,
      "Words cut deeper than any blade",
    ],
    closeup: [
      "Eyes burning with determination",
      "A face twisted with emotion",
      "The resolve is absolute",
    ],
    reaction: [
      "Shock ripples through the scene",
      `Disbelief — this can't be happening`,
      "The moment changes everything",
    ],
  };

  const opts = scenes[_panelType];
  const seed = background.length + arc.length;
  return opts[seed % opts.length];
}

export function generateMangaPage(
  prompt: string,
  panelCount: number,
  styleIntensity: number,
  _textStyle: TextStyle,
): MangaPage {
  const keywords = extractKeywords(prompt);
  const background =
    keywords.locations[0] || keywords.nouns[0] || "unknown realm";
  const chars = keywords.characters;

  // Determine genre from prompt
  const lower = prompt.toLowerCase();
  let genre = "Action";
  if (
    lower.includes("love") ||
    lower.includes("romance") ||
    lower.includes("heart")
  )
    genre = "Romance";
  else if (
    lower.includes("mystery") ||
    lower.includes("detective") ||
    lower.includes("clue")
  )
    genre = "Mystery";
  else if (
    lower.includes("school") ||
    lower.includes("student") ||
    lower.includes("class")
  )
    genre = "School Life";
  else if (
    lower.includes("magic") ||
    lower.includes("wizard") ||
    lower.includes("spell")
  )
    genre = "Fantasy";
  else if (
    lower.includes("space") ||
    lower.includes("robot") ||
    lower.includes("cyber")
  )
    genre = "Sci-Fi";

  // Story arcs based on panel count
  const arcs =
    panelCount <= 4
      ? ["setup", "conflict", "climax", "resolution"]
      : panelCount === 5
        ? ["setup", "conflict", "conflict", "climax", "resolution"]
        : ["setup", "setup", "conflict", "conflict", "climax", "resolution"];

  const panelTypesByArc: Record<string, PanelType[]> = {
    setup: ["establishing", "dialogue"],
    conflict: ["action", "closeup", "dialogue"],
    climax: ["action", "action", "closeup"],
    resolution: ["dialogue", "reaction", "closeup"],
  };

  const panels: MangaPanel[] = arcs.slice(0, panelCount).map((arc, idx) => {
    const arcTypes = panelTypesByArc[arc];
    const type = arcTypes[idx % arcTypes.length];
    const char = chars[idx % chars.length] || "Hero";
    const scene = generateScene(type, background, arc);
    const dialogue = generateDialogue(type, scene, char, keywords, arc);
    const onomList = ONOMATOPOEIA[type];
    const onom =
      onomList.length > 0
        ? onomList[Math.floor((idx * 7 + styleIntensity) % onomList.length)]
        : undefined;

    // Panel sizing variety
    let colSpan = 1;
    let rowSpan = 1;
    if (idx === 0 && panelCount <= 4) colSpan = 2; // Wide establishing shot
    if (type === "action" && idx === Math.floor(panelCount / 2)) {
      colSpan = 2;
    } // Wide action panel

    return {
      id: idx + 1,
      type,
      scene,
      characters: [char],
      background,
      dialogue,
      speaker: char,
      thought: type === "closeup" ? "I have to win this..." : undefined,
      onomatopoeia: onom,
      colSpan,
      rowSpan,
    };
  });

  // Generate title from prompt
  const titleWords = prompt
    .split(" ")
    .slice(0, 4)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1));
  const title = titleWords.join(" ");

  return { title, panels, genre };
}
