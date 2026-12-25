type Rgb = [number, number, number];

export const isHex = (value: unknown): value is string =>
  typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);

function toRgb(hex: string): Rgb {
  const value = parseInt(hex.slice(1), 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
}

function toHex(rgb: Rgb) {
  return `#${rgb
    .map((channel) => Math.round(channel).toString(16).padStart(2, "0"))
    .join("")}`;
}

export function luminance(hex: string) {
  const [r, g, b] = toRgb(hex).map((channel) => {
    const s = channel / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** WCAG contrast ratio, from 1 to 21. */
export function contrast(a: string, b: string) {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

/** Moves `from` towards `to` by `amount` (0 to 1). */
export function mix(from: string, to: string, amount: number) {
  const a = toRgb(from);
  const b = toRgb(to);
  return toHex(a.map((c, i) => c + (b[i] - c) * amount) as Rgb);
}

/** Black or white, whichever reads better on the background. */
export function inkOn(background: string, dark = "#14130f", light = "#ffffff") {
  return contrast(dark, background) >= contrast(light, background)
    ? dark
    : light;
}

/**
 * Nudges a colour until it meets the target contrast on a background, so an
 * accent someone picks by eye can never make their page unreadable.
 */
export function legible(
  color: string,
  background: string,
  target = 4.5,
  towards = inkOn(background, "#000000"),
) {
  for (let amount = 0; amount < 1; amount += 0.04) {
    const candidate = mix(color, towards, amount);
    if (contrast(candidate, background) >= target) return candidate;
  }
  return towards;
}
