// Add a video only when the recording exists in public/projects.
// Use a silent, fast-start H.264 MP4 or WebM (up to 1440px wide).
// Describe the interaction shown in the recording for nonvisual visitors.
export type ProjectVideo = { src: `/projects/${string}.${"mp4" | "webm"}`; description: string };

export const projectMedia: Record<string, { category: string; light: string; video?: ProjectVideo }> = {
  husnalogy: { category: "E-commerce", light: "#dcc7a1" },
  tara: { category: "E-commerce", light: "#d57988" },
  "epic-elites": { category: "Esports / Digital Platform", light: "#967adb" },
  prichat: { category: "Real-time Communication", light: "#61c9bc" },
};
