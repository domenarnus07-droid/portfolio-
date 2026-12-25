// © 2026 Domen Arnuš. Vse pravice pridržane.
"use client";

// Posnetek projekta v več pripravljenih velikostih (scripts/images.js). Brskalnik
// sam izbere pravo iz srcset, zato ni treba obdelave na strežniku. Prenese se šele,
// ko se okvir približa zaslonu (.img-wait v globals.css); brez JavaScripta takoj.
// Slika v "src" je WebP za starejše brskalnike, ki ne znajo AVIF.
import { preload } from "react-dom";
import type { ImgHTMLAttributes } from "react";
import { imageWidths } from "@/lib/imageWidths";
import { whenNear } from "@/lib/near";

type Props = Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "srcSet" | "loading"> & {
  src: string;
  alt: string;
  sizes: string;
  kind?: keyof typeof imageWidths;
  priority?: boolean; // vidna takoj ob odprtju
  now?: boolean; // brez čakanja, ker jo je obiskovalec pravkar odprl
};

const wait = (el: HTMLPictureElement | null) => (el ? whenNear(el, () => el.classList.remove("img-wait")) : undefined);

// Brez "width" in "height" slika zapolni svoj okvir.
export function Img({ src, alt, sizes, kind = "wide", priority, now = priority, className = "", ...rest }: Props) {
  const srcSet = imageWidths[kind].map((w) => `${src.replace(".webp", `-${w}.avif`)} ${w}w`).join(", ");
  if (priority) preload(src, { as: "image", type: "image/avif", imageSrcSet: srcSet, imageSizes: sizes, fetchPriority: "high" });
  const fill = rest.width ? "" : "img-fill";
  return (
    <picture ref={now ? undefined : wait} className={now ? "contents" : `img-wait ${fill || "block"}`}>
      <source type="image/avif" srcSet={srcSet} sizes={sizes} />
      <img alt={alt} src={src} decoding="async"
        loading={now ? undefined : "lazy"} fetchPriority={priority ? "high" : undefined}
        className={`${fill} ${className}`} {...rest} />
    </picture>
  );
}
