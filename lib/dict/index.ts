// © 2026 Domen Arnuš. Vse pravice pridržane.
// Slovarji za strežnik. Brskalnik dobi samo tistega, ki ga stran rabi.
import type { Lang } from "../langs";
import { de } from "./de";
import { en } from "./en";
import { hr } from "./hr";
import { sl, type Dict } from "./sl";

export const dicts: Record<Lang, Dict> = { sl, en, hr, de };
