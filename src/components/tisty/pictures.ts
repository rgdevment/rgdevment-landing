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

export type Shaded = { shade: "light" | "dark"; picture: Picture }[];

async function pictureOf(image: string, alt: string): Promise<Picture | null> {
  const webp = variantsOf(image, "webp");
  if (!webp.length) return null;
  const { width, height } = await sharp(`./public${webp.at(-1)!.path}`).metadata();
  return { width, height, alt, avif: srcsetOf(image, "avif"), webp: srcsetOf(image, "webp"), fallback: versioned(webp[0].path) };
}

export async function shadesOf(image: string, alt: string): Promise<Shaded> {
  const light = await pictureOf(image, alt);
  const dark = await pictureOf(`${image}-dark`, alt);
  if (!light || !dark) throw new Error(`${image} needs its light and its dark capture`);
  return [
    { shade: "light", picture: light },
    { shade: "dark", picture: dark },
  ];
}
