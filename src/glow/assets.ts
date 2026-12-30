/**
 * Bundled ready-made artwork + upload helpers for the preview app.
 *
 * The images are imported (not referenced from /public) so Vite inlines them
 * into the single-file build — the profile still looks complete when only
 * dist/index.html is served.
 */
import avatar from "../assets/glow/avatar.webp";
import banner from "../assets/glow/banner.webp";
import crown from "../assets/glow/art-crown.webp";
import moon from "../assets/glow/art-moon.webp";
import rose from "../assets/glow/art-rose.webp";
import storm from "../assets/glow/art-storm.webp";

export type Preset = { key: string; label: string };

export const PRESET_SRC: Record<string, string> = {
  "preset:avatar": avatar,
  "preset:banner": banner,
  "preset:crown": crown,
  "preset:moon": moon,
  "preset:rose": rose,
  "preset:storm": storm,
};

/** Resolve a stored value (preset key or uploaded data URL) to an image src. */
export function assetSrc(value: string): string {
  return PRESET_SRC[value] ?? value;
}

export const AVATAR_PRESETS: Preset[] = [{ key: "preset:avatar", label: "Illustrated portrait" }];

export const BANNER_PRESETS: Preset[] = [
  { key: "preset:banner", label: "Moonlit cloak" },
  { key: "preset:moon", label: "Moon watcher" },
  { key: "preset:storm", label: "Violet Storm" },
  { key: "preset:crown", label: "Crowned" },
  { key: "preset:rose", label: "Violet rose" },
];

export const GALLERY_PRESETS: Preset[] = [
  { key: "preset:crown", label: "The Crown" },
  { key: "preset:moon", label: "Moonlit Path" },
  { key: "preset:rose", label: "Violet Rose" },
  { key: "preset:storm", label: "Violet Storm" },
];

export function presetLabel(key: string): string {
  return (
    [...BANNER_PRESETS, ...GALLERY_PRESETS, ...AVATAR_PRESETS].find((p) => p.key === key)?.label ?? "Artwork"
  );
}
