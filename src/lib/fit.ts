import type { CSSProperties } from "react";
import { TYPEFACES, type TypefaceId } from "@/lib/looks";

/**
 * Sizes a name so it fills its line.
 *
 * Two of the heading faces have a width axis, so a short name is set wide and
 * a long one is condensed before the type gets any smaller. The numbers below
 * are advance widths read from the font files (thousandths of an em). Working
 * from them keeps this pure, so the server can render the final size and the
 * page never shifts.
 */
const CHARS =
  " !\"#$%&'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~ßæøœđłı’";

const GROTESK_75 = [
  163, 218, 370, 542, 449, 705, 617, 176, 292, 292, 260, 480, 199, 339, 186,
  341, 480, 334, 441, 457, 494, 457, 475, 463, 455, 475, 186, 199, 480, 480,
  480, 428, 686, 481, 453, 470, 480, 370, 363, 491, 485, 233, 276, 481, 345,
  627, 481, 484, 458, 508, 467, 438, 380, 472, 457, 728, 474, 477, 419, 304,
  342, 304, 480, 392, 302, 452, 452, 421, 452, 425, 284, 449, 457, 219, 219,
  439, 219, 712, 457, 437, 452, 452, 295, 402, 269, 457, 417, 624, 444, 413,
  349, 329, 219, 329, 480, 558, 653, 437, 671, 556, 278, 219, 199,
];
const GROTESK_100 = [
  208, 279, 455, 686, 673, 864, 766, 220, 374, 374, 307, 600, 232, 423, 223,
  461, 619, 439, 583, 597, 654, 609, 635, 592, 610, 635, 223, 232, 600, 600,
  600, 568, 894, 753, 708, 770, 754, 641, 627, 818, 797, 307, 430, 738, 578,
  922, 786, 802, 675, 843, 732, 672, 643, 738, 766, 1029, 786, 742, 639, 384,
  435, 384, 600, 476, 302, 645, 645, 581, 645, 585, 386, 625, 639, 286, 286,
  633, 286, 975, 639, 605, 645, 645, 418, 540, 418, 640, 592, 831, 640, 585,
  539, 426, 303, 426, 600, 690, 916, 605, 973, 556, 278, 286, 232,
];
const GROTESK_125 = [
  208, 268, 446, 729, 712, 976, 799, 207, 385, 385, 317, 720, 250, 412, 245,
  522, 786, 440, 641, 686, 719, 693, 718, 627, 696, 718, 245, 250, 720, 720,
  720, 592, 944, 861, 761, 832, 813, 703, 664, 870, 860, 303, 465, 843, 606,
  1009, 870, 865, 734, 908, 797, 736, 680, 794, 869, 1142, 846, 814, 696, 387,
  495, 387, 720, 482, 330, 717, 716, 665, 717, 684, 415, 690, 708, 287, 287,
  708, 287, 1099, 708, 686, 716, 717, 430, 615, 451, 709, 673, 915, 686, 657,
  592, 441, 296, 441, 720, 753, 1052, 686, 1140, 556, 278, 287, 250,
];
const SERIF = [
  227, 267, 360, 620, 620, 811, 767, 191, 279, 279, 394, 575, 244, 329, 242,
  392, 620, 620, 620, 620, 620, 620, 620, 620, 620, 620, 275, 281, 575, 575,
  575, 489, 903, 746, 684, 715, 787, 690, 629, 777, 845, 369, 425, 785, 637,
  1046, 784, 808, 659, 809, 724, 579, 737, 799, 730, 1046, 751, 718, 670, 296,
  392, 296, 575, 410, 500, 526, 596, 484, 608, 503, 378, 524, 605, 291, 270,
  588, 285, 901, 613, 577, 608, 594, 428, 432, 386, 593, 579, 812, 572, 568,
  489, 294, 221, 294, 575, 656, 783, 591, 894, 500, 278, 291, 241,
];

type Master = { stretch: number; advance: (index: number) => number };

const table = (stretch: number, widths: number[]): Master => ({
  stretch,
  // Letters outside the table (other scripts, symbols) get a roomy average.
  advance: (index) => widths[index] ?? 760,
});
const fixed = (stretch: number, width: number): Master => ({
  stretch,
  advance: () => width,
});

/** Narrowest first. */
const MASTERS: Record<TypefaceId, Master[]> = {
  grotesk: [
    table(75, GROTESK_75),
    table(100, GROTESK_100),
    table(125, GROTESK_125),
  ],
  serif: [table(100, SERIF)],
  mono: [fixed(75, 600), fixed(100, 700), fixed(112.5, 750)],
};

/** Accented letters share the width of their base letter. */
function glyphs(text: string) {
  return [...text.normalize("NFD").replace(/\p{M}/gu, "")].map((char) =>
    CHARS.indexOf(char),
  );
}

/**
 * Leaves air for kerning and for the pixel rounding that happens once the type
 * gets small, which would otherwise push a long name past its line.
 */
const LINE = 93;

function fitLines(lines: string[], face: TypefaceId, maxSize: number) {
  const masters = MASTERS[face];
  const { tracking } = TYPEFACES[face];
  const encoded = lines.map(glyphs);

  const widest = (stretch: number) => {
    const upper = Math.max(
      masters.findIndex((master) => master.stretch >= stretch),
      0,
    );
    const lower = Math.max(upper - 1, 0);
    const [a, b] = [masters[lower], masters[upper]];
    const t =
      a === b ? 0 : (stretch - a.stretch) / (b.stretch - a.stretch);
    return Math.max(
      ...encoded.map((line) =>
        line.reduce(
          (sum, index) =>
            sum +
            a.advance(index) * (1 - t) +
            b.advance(index) * t +
            tracking * 1000,
          0,
        ),
      ),
    );
  };

  const min = masters[0].stretch;
  const max = masters[masters.length - 1].stretch;
  for (let stretch = max; stretch >= min; stretch -= 2.5) {
    if ((maxSize * widest(stretch)) / 1000 <= LINE) {
      return { size: maxSize, stretch };
    }
  }
  return { size: (LINE * 1000) / widest(min), stretch: min };
}

/** Splits a name over as few lines as keeps the longest one short. */
export function splitName(name: string) {
  const words = name.split(" ");
  const splitInto = (count: number): string[][] => {
    if (count === 1) return [[words.join(" ")]];
    const options: string[][] = [];
    const walk = (start: number, left: number, lines: string[]) => {
      if (left === 1) {
        options.push([...lines, words.slice(start).join(" ")]);
        return;
      }
      for (let end = start + 1; end <= words.length - left + 1; end++) {
        walk(end, left - 1, [...lines, words.slice(start, end).join(" ")]);
      }
    };
    walk(0, count, []);
    return options;
  };
  const longest = (lines: string[]) =>
    Math.max(...lines.map((line) => line.length));
  const best = (count: number) =>
    splitInto(count).reduce((a, b) => (longest(b) < longest(a) ? b : a));

  if (words.length === 1) return words;
  const two = best(2);
  return words.length > 2 && longest(two) > 14 ? best(3) : two;
}

const vars = (prefix: string, fit: { size: number; stretch: number }) => ({
  [`--${prefix}-size`]: fit.size.toFixed(3),
  [`--${prefix}-stretch`]: `${fit.stretch}%`,
});

/**
 * Lines plus CSS variables for `.name`. Sizes are percentages of the
 * container's width (`cqi`), for the name on one line and stacked.
 */
export function fitName(name: string, face: TypefaceId) {
  const clean = name.trim().replace(/\s+/g, " ") || "Your name";
  const lines = splitName(clean);
  const stacked = lines.map((line, i) =>
    i === lines.length - 1 ? `${line}.` : line,
  );
  return {
    lines,
    style: {
      ...vars("line", fitLines([`${clean}.`], face, 19)),
      ...vars("stack", fitLines(stacked, face, 26)),
    } as CSSProperties,
  };
}
