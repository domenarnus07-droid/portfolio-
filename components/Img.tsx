// © 2026 Domen Arnuš. Vse pravice pridržane.
// Posnetek projekta v več pripravljenih velikostih (scripts/images.js). Brskalnik
// sam izbere pravo iz srcset, zato ni treba ne JavaScripta ne obdelave na strežniku.
// Slika v "src" je WebP za starejše brskalnike, ki ne znajo AVIF.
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

// Brez "width" in "height" slika zapolni svoj okvir.
export function Img({ src, alt, sizes, kind = "wide", priority, className = "", ...rest }: Props) {
  const srcSet = imageWidths[kind].map((w) => `${src.replace(".webp", `-${w}.avif`)} ${w}w`).join(", ");
  if (priority) preload(src, { as: "image", type: "image/avif", imageSrcSet: srcSet, imageSizes: sizes, fetchPriority: "high" });
  return (
    <picture className="contents">
      <source type="image/avif" srcSet={srcSet} sizes={sizes} />
      <img alt={alt} src={src} decoding="async"
        loading={priority ? undefined : "lazy"} fetchPriority={priority ? "high" : undefined}
        className={`${rest.width ? "" : "img-fill"} ${className}`} {...rest} />
    </picture>
  );
}
