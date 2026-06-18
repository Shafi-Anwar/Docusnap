export type Format = "email" | "blog" | "linkedin" | "resume";

export function formatText(text: string, type: Format) {
  const clean = text.trim();

  switch (type) {
    case "email":
      return `Subject: Quick Update\n\n${clean}\n\nRegards,`;

    case "blog":
      return `# Blog Post\n\n${clean}\n\n---\nWritten with DocuSnap`;

    case "linkedin":
      return `${clean}\n\n#Career #Growth`;

    case "resume":
      return clean
        .split(".")
        .map((s) => `• ${s.trim()}`)
        .filter(Boolean)
        .join("\n");

    default:
      return clean;
  }
}