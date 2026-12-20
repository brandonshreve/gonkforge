import { DISPLAY_NAME, FUSION_SLUGS, INGREDIENT_BY_SLUG, NAME_LOOKUP } from "../data/lookups";
import { normalize } from "./normalize";

const FUSION_SET = new Set(FUSION_SLUGS);

export interface ParsedList {
  counts: Record<string, number>;
  unknown: string[];
  fusionOnly: string[];
  bookOnly: string[];
}

export function parseDroidList(text: string): ParsedList {
  const counts: Record<string, number> = {};
  const unknown: string[] = [];
  const fusionOnly: string[] = [];
  const bookOnly: string[] = [];
  const cleaned = text.replace(/\bscourge[d]?\b/gi, " ");
  const segments = cleaned
    .split(/[,;\n\r/+&]+|\band\b/i)
    .map((part) => part.trim())
    .filter((part) => part.length > 0);

  const addSlug = (slug: string, count: number) => {
    if (INGREDIENT_BY_SLUG[slug]) counts[slug] = (counts[slug] ?? 0) + count;
    else if (FUSION_SET.has(slug)) fusionOnly.push(DISPLAY_NAME[slug] ?? slug);
    else bookOnly.push(DISPLAY_NAME[slug] ?? slug);
  };

  for (const segment of segments) {
    let body = segment;
    let count = 1;
    const pre = body.match(/^(\d+)\s*[x×*]?\s*(.+)$/i);
    const post = body.match(/^(.+?)\s*[x×*]\s*(\d+)$/i);
    const postPlain = body.match(/^(.+?)\s+(\d+)$/);
    if (pre && !NAME_LOOKUP[normalize(body)]) {
      count = parseInt(pre[1], 10);
      body = pre[2];
    } else if (post) {
      count = parseInt(post[2], 10);
      body = post[1];
    } else if (postPlain && !NAME_LOOKUP[normalize(body)]) {
      count = parseInt(postPlain[2], 10);
      body = postPlain[1];
    }
    if (!Number.isFinite(count) || count < 1) count = 1;

    const whole = NAME_LOOKUP[normalize(body)];
    if (whole) {
      addSlug(whole, count);
      continue;
    }

    const words = body.split(/\s+/).filter((word) => word.length > 0);
    let index = 0;
    while (index < words.length) {
      let matched = false;
      for (let length = Math.min(3, words.length - index); length >= 1; length--) {
        const piece = words.slice(index, index + length).join(" ");
        let pieceCount = count;
        let key = normalize(piece);
        const loneCount = piece.match(/^(\d+)[x×*]?$/i);
        if (loneCount && length === 1) {
          count = parseInt(loneCount[1], 10);
          index += 1;
          matched = true;
          break;
        }
        const lead = piece.match(/^(\d+)\s*[x×*]\s*(.+)$/i);
        if (lead) {
          pieceCount = parseInt(lead[1], 10);
          key = normalize(lead[2]);
        }
        const slug = NAME_LOOKUP[key];
        if (slug) {
          addSlug(slug, pieceCount);
          index += length;
          matched = true;
          break;
        }
      }
      if (!matched) {
        unknown.push(words[index]);
        index += 1;
      }
    }
  }

  return { counts, unknown, fusionOnly, bookOnly };
}
