export interface ParsedChannel {
  type: "id" | "handle" | "username" | "custom";
  value: string;
}

export function parseYouTubeUrl(input: string): ParsedChannel | null {
  const trimmed = input.trim();

  if (!trimmed) return null;

  // Direct channel ID (starts with UC)
  if (/^UC[\w-]{22}$/.test(trimmed)) {
    return { type: "id", value: trimmed };
  }

  // Handle format: @username
  if (/^@[\w.-]+$/.test(trimmed)) {
    return { type: "handle", value: trimmed };
  }

  // Try parsing as URL
  try {
    const url = new URL(
      trimmed.startsWith("http") ? trimmed : `https://${trimmed}`
    );

    if (!url.hostname.includes("youtube.com") && !url.hostname.includes("youtu.be")) {
      return null;
    }

    const pathParts = url.pathname.split("/").filter(Boolean);

    // youtube.com/channel/UCxxxxxx
    if (pathParts[0] === "channel" && pathParts[1]) {
      return { type: "id", value: pathParts[1] };
    }

    // youtube.com/@handle
    if (pathParts[0]?.startsWith("@")) {
      return { type: "handle", value: pathParts[0] };
    }

    // youtube.com/c/customname
    if (pathParts[0] === "c" && pathParts[1]) {
      return { type: "custom", value: pathParts[1] };
    }

    // youtube.com/user/username
    if (pathParts[0] === "user" && pathParts[1]) {
      return { type: "username", value: pathParts[1] };
    }

    // youtube.com/customname (bare path) — exclude known non-channel paths
    const reservedPaths = new Set([
      "feed", "premium", "shorts", "watch", "results", "playlist",
      "gaming", "music", "live", "hashtag", "trending", "account",
      "reporthistory", "paid_memberships",
    ]);
    if (pathParts.length === 1 && pathParts[0] && !reservedPaths.has(pathParts[0].toLowerCase())) {
      return { type: "handle", value: `@${pathParts[0]}` };
    }
  } catch {
    // Not a valid URL, try as handle
    if (/^[\w.-]+$/.test(trimmed)) {
      return { type: "handle", value: `@${trimmed}` };
    }
  }

  return null;
}
