// © 2026 Domen Arnuš. Vse pravice pridržane.
// Posnetek projekta v več pripravljenih velikostih (scripts/images.js). Brskalnik
// sam izbere pravo iz srcset, zato ni treba ne JavaScripta ne obdelave na strežniku.
import { preload } from "react-dom";
import type { ImgHTMLAttributes } from "react";
import { imageWidths } from "@/lib/imageWidths";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "loading"> & {
  src: string;
  alt: string;
  sizes: string;
  kind?: keyof typeof imageWidths;
  priority?: boolean; // vidna takoj ob odprtju
};

const url = (src: string, w: number) => src.replace(".webp", `-${w}.webp`);

// Brez "width" in "height" slika zapolni svoj okvir.
export function Img({ src, alt, sizes, kind = "wide", priority, className = "", ...rest }: Props) {
  const srcSet = imageWidths[kind].map((w) => `${url(src, w)} ${w}w`).join(", ");
  const fallback = url(src, imageWidths[kind][imageWidths[kind].length - 1]);
  if (priority) preload(fallback, { as: "image", imageSrcSet: srcSet, imageSizes: sizes, fetchPriority: "high" });
  return (
    // eslint-disable-next-line @next/next/no-img-element -- velikosti so že pripravljene
    <img alt={alt} sizes={sizes} srcSet={srcSet} src={fallback} decoding="async"
      loading={priority ? undefined : "lazy"} fetchPriority={priority ? "high" : undefined}
      className={`${rest.width ? "" : "img-fill"} ${className}`} {...rest} />
  );
}
