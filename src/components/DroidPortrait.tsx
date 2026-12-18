import { useState } from "react";
import { hasDroidPicture, rarityOf } from "../data/lookups";
import type { Rarity } from "../data/types";

export function DroidPortrait({
  slug,
  name,
  rarity,
  size = "md",
  showName = true,
}: {
  slug: string;
  name: string;
  rarity?: Rarity;
  size?: "md" | "lg";
  showName?: boolean;
}) {
  const [failed, setFailed] = useState(false);
  const tone = rarity ?? rarityOf(slug);
  const pictured = hasDroidPicture(slug) && !failed;
  return (
    <figure className={`portrait portrait--${size} rarity-${tone.toLowerCase()}`}>
      {pictured ? (
        <img
          src={`/droids/${slug}.png`}
          alt=""
          width={size === "lg" ? 96 : 72}
          height={size === "lg" ? 96 : 72}
          loading="lazy"
          decoding="async"
          onError={() => setFailed(true)}
        />
      ) : (
        <span className="portrait-fallback">{tone}</span>
      )}
      {showName ? <figcaption>{name}</figcaption> : null}
    </figure>
  );
}
