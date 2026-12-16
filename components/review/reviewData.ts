import { curriculumModules, type ModuleId } from "@/data/curriculumData";
import { PART_DETAILS } from "@/data/partDetails";

export interface PartCard {
  key: string;
  moduleId: ModuleId;
  moduleTitle: string;
  moduleIcon: string;
  level: number;
  levelTitle: string;
  part: string;
  text: string;
}

/** كل أجزاء المجسمات التي لها شرح، مأخوذة من بيانات المنهاج نفسها دون تكرار داخل الوحدة */
export function buildPartCards(): PartCard[] {
  const out: PartCard[] = [];
  for (const m of curriculumModules) {
    const seen = new Set<string>();
    for (const l of m.levels) {
      for (const part of l.visualElements) {
        const text = PART_DETAILS[part];
        if (!text || seen.has(part)) continue;
        seen.add(part);
        out.push({ key: `${m.id}:${part}`, moduleId: m.id, moduleTitle: m.title, moduleIcon: m.icon, level: l.order, levelTitle: l.title, part, text });
      }
    }
  }
  return out;
}

export function shuffle<T>(items: T[]): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function readStore<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeStore(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين غير متاح */
  }
}
