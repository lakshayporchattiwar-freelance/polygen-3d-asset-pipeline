const createThumbnail = (title, colorA, colorB, glyph) => {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 220">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${colorA}"/>
          <stop offset="100%" stop-color="${colorB}"/>
        </linearGradient>
      </defs>
      <rect width="320" height="220" rx="22" fill="url(#bg)"/>
      <circle cx="160" cy="100" r="57" fill="white" opacity=".16"/>
      <text x="160" y="122" text-anchor="middle"
        font-size="65" fill="white">${glyph}</text>
      <text x="160" y="190" text-anchor="middle"
        font-family="Arial" font-size="15" fill="white">${title}</text>
    </svg>`;

  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
};

const recentAssets = [
  {
    id: "demo-chest",
    name: "Treasure Chest",
    format: "GLB",
    thumbnail: createThumbnail("Treasure Chest", "#7256D8", "#B9A4FF", "◇"),
  },
  {
    id: "demo-tree",
    name: "Fantasy Tree",
    format: "GLB",
    thumbnail: createThumbnail("Fantasy Tree", "#247E79", "#8ED8C2", "♧"),
  },
  {
    id: "demo-helmet",
    name: "Knight Helmet",
    format: "GLB",
    thumbnail: createThumbnail("Knight Helmet", "#59637D", "#B7C4D9", "♜"),
  },
  {
    id: "demo-chair",
    name: "Modern Chair",
    format: "GLB",
    thumbnail: createThumbnail("Modern Chair", "#D28A65", "#F1C7A2", "⌂"),
  },
];

const baseModel = {
  id: "demo-dragon",
  name: "Dragon",
  format: "GLB",
  fileSize: "2.4 MB",
  polygonCount: 48752,
  dimensions: "1.8 × 1.6 × 1.7",
  status: "completed",
};

const statusFixtures = {
  completed: {
    ...baseModel,
    status: "completed",
    progress: 100,
    stageMessage: "Generation completed",
  },
  processing: {
    ...baseModel,
    status: "processing",
    progress: 62,
    stageMessage: "Optimizing geometry",
  },
  queued: {
    ...baseModel,
    status: "queued",
    progress: 0,
    stageMessage: "Waiting in queue",
  },
  failed: {
    ...baseModel,
    status: "failed",
    progress: null,
    stageMessage: "Demo generation failed",
    error: {
      code: "DEMO_ERROR",
      message: "This is a sample failure state for interface preview.",
    },
  },
};

export const demoFixtures = import.meta.env.DEV
  ? {
      model: baseModel,
      statuses: statusFixtures,
      recentAssets,
      empty: {
        model: null,
        recentAssets: [],
      },
    }
  : null;
