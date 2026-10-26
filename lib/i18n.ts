import cn from "@/locales/cn";
import en from "@/locales/en";
import type { Dictionary } from "@/locales/types";

export type Language = "en" | "cn";

export type { Dictionary };

const DICTIONARIES: Record<Language, Dictionary> = { en, cn };

export function getDictionary(language: Language): Dictionary {
  return DICTIONARIES[language];
}

type LeafPaths<T> = T extends string
  ? never
  : T extends readonly unknown[]
    ? never
    : {
        [K in keyof T & string]: T[K] extends string
          ? K
          : `${K}.${LeafPaths<T[K]>}`;
      }[keyof T & string];

export type TranslationKey = LeafPaths<Dictionary>;

/**
 * Resolves a dotted dictionary path. Missing keys fall back to the key itself
 * so a partial translation can never crash a page.
 */
export function translate(dictionary: Dictionary, key: string): string {
  let node: unknown = dictionary;
  for (const part of key.split(".")) {
    if (typeof node !== "object" || node === null) return key;
    node = (node as Record<string, unknown>)[part];
  }
  return typeof node === "string" ? node : key;
}
