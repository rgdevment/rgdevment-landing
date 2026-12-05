import sharp from "sharp";
import { srcsetOf, variantsOf } from "../../screens";
import { versioned } from "../../versioned";

export type Picture = {
  width?: number;
  height?: number;
  alt: string;
  avif: string;
  webp: string;
  fallback: string;
};

// tabear's captures exist only in its dark look, so each screen is one picture, not a light and a dark one.
export async function pictureOf(image: string, alt: string): Promise<Picture> {
  const webp = variantsOf(image, "webp");
  if (!webp.length) throw new Error(`${image} has no webp variants in public/`);
  const { width, height } = await sharp(`./public${webp.at(-1)!.path}`).metadata();
  return { width, height, alt, avif: srcsetOf(image, "avif"), webp: srcsetOf(image, "webp"), fallback: versioned(webp[0].path) };
}
