// © 2026 Domen Arnuš. Vse pravice pridržane.
// Priprava priponke v brskalniku: velike fotografije se pomanjšajo, da gredo skozi obrazec.
import { kindOf } from "./files";

const KEEP = 900_000; // manjše datoteke gredo take, kot so
const SIDE = 2000;

const base64 = (blob: Blob) =>
  new Promise<string>((done, fail) => {
    const reader = new FileReader();
    reader.onload = () => done(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => fail(reader.error);
    reader.readAsDataURL(blob);
  });

async function smaller(file: File, kind: string): Promise<Blob> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext("2d")!.drawImage(image, 0, 0, canvas.width, canvas.height);
  image.close();
  // PNG ima lahko prosojno ozadje, ki ga JPEG ne pozna.
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, kind === "png" ? "image/webp" : "image/jpeg", 0.86));
  return blob && blob.size < file.size ? blob : file;
}

export type Ready = { name: string; data: string; size: number; preview?: string };

// null: vrste ne sprejemamo ali pa datoteke ni mogoče prebrati.
export async function prepare(file: File): Promise<Ready | null> {
  try {
    const kind = kindOf(new Uint8Array(await file.slice(0, 16).arrayBuffer()));
    if (!kind) return null;
    const blob = kind !== "pdf" && file.size > KEEP ? await smaller(file, kind) : file;
    return { name: file.name, data: await base64(blob), size: blob.size, preview: kind === "pdf" ? undefined : URL.createObjectURL(blob) };
  } catch {
    return null;
  }
}
