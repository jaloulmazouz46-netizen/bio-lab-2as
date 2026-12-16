"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { curriculumModules } from "@/data/curriculumData";
import { buildPartCards, readStore, shuffle, writeStore, type PartCard } from "@/components/review/reviewData";

const STORE = "biolab.flash.known";

export default function Flashcards() {
  const all = useMemo(() => buildPartCards(), []);
  const [moduleId, setModuleId] = useState<string>("all");
  const [onlyUnknown, setOnlyUnknown] = useState(false);
  const [known, setKnown] = useState<string[]>([]);
  const [deck, setDeck] = useState<PartCard[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    setKnown(readStore<string[]>(STORE, []));
  }, []);

  const pool = useMemo(() => all.filter((c) => (moduleId === "all" || c.moduleId === moduleId) && (!onlyUnknown || !known.includes(c.key))), [all, moduleId, onlyUnknown, known]);

  // يُبنى الترتيب العشوائي بعد التركيب فقط لتفادي اختلاف الخادم والمتصفح
  useEffect(() => {
    setDeck(shuffle(pool));
    setIndex(0);
    setFlipped(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [moduleId, onlyUnknown, all]);

  const card = deck[index];
  const knownCount = all.filter((c) => (moduleId === "all" || c.moduleId === moduleId) && known.includes(c.key)).length;
  const total = all.filter((c) => moduleId === "all" || c.moduleId === moduleId).length;

  const go = (step: number) => {
    if (!deck.length) return;
    setIndex((i) => (i + step + deck.length) % deck.length);
    setFlipped(false);
  };

  const mark = (isKnown: boolean) => {
    if (!card) return;
    const next = isKnown ? Array.from(new Set([...known, card.key])) : known.filter((k) => k !== card.key);
    setKnown(next);
    writeStore(STORE, next);
    go(1);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "SELECT" || tag === "INPUT") return;
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setFlipped((f) => !f);
      } else if (e.key === "ArrowLeft") go(1);
      else if (e.key === "ArrowRight") go(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck.length]);

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="text-3xl font-extrabold">🃏 بطاقات المراجعة</h1>
      <p className="mt-2 text-sm leading-7 text-slate-600">كل بطاقة تمثل جزءاً من المجسمات ثلاثية الأبعاد: اقرأ اسم الجزء، تذكّر بنيته ووظيفته، ثم اقلب البطاقة للتأكد.</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <select value={moduleId} onChange={(e) => setModuleId(e.target.value)} className="rounded-xl border border-[#e4e1f5] bg-white px-3 py-2 text-sm" aria-label="الوحدة">
          <option value="all">كل الوحدات</option>
          {curriculumModules.map((m) => (
            <option key={m.id} value={m.id}>
              {m.icon} {m.title}
            </option>
          ))}
        </select>
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input type="checkbox" checked={onlyUnknown} onChange={(e) => setOnlyUnknown(e.target.checked)} />
          البطاقات التي لم أتقنها فقط
        </label>
        <span className="mr-auto rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
          أتقنت {knownCount} من {total}
        </span>
      </div>

      {card ? (
        <>
          <button
            type="button"
            onClick={() => setFlipped((f) => !f)}
            className="mt-6 flex min-h-[18rem] w-full flex-col items-center justify-center rounded-3xl border bg-white p-8 text-center shadow-xl shadow-violet-200/50 transition hover:shadow-violet-300/60"
            style={{ borderColor: flipped ? "#6d5ce8" : "#e4e1f5" }}
            aria-live="polite"
          >
            <span className="text-xs text-slate-500">
              {card.moduleIcon} {card.moduleTitle} · المستوى {card.level}: {card.levelTitle}
            </span>
            {flipped ? (
              <>
                <span className="mt-4 text-lg font-extrabold" style={{ color: "#5646d6" }}>
                  {card.part}
                </span>
                <span className="mt-4 text-base leading-8 text-slate-700">{card.text}</span>
              </>
            ) : (
              <>
                <span className="mt-6 text-2xl font-extrabold leading-10">{card.part}</span>
                <span className="mt-6 text-sm text-slate-500">ما بنيته؟ وما وظيفته؟ (انقر أو اضغط المسافة لقلب البطاقة)</span>
              </>
            )}
          </button>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button type="button" onClick={() => go(-1)} className="rounded-xl border border-[#e4e1f5] bg-white px-4 py-2 text-sm font-bold">
              → السابقة
            </button>
            <span className="text-sm text-slate-500">
              {index + 1} / {deck.length}
            </span>
            <button type="button" onClick={() => go(1)} className="rounded-xl border border-[#e4e1f5] bg-white px-4 py-2 text-sm font-bold">
              التالية ←
            </button>
            <span className="mr-auto flex gap-2">
              <button type="button" onClick={() => mark(false)} className="rounded-xl bg-amber-50 px-4 py-2 text-sm font-bold text-amber-700">
                أعد المراجعة
              </button>
              <button type="button" onClick={() => mark(true)} className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-bold text-white">
                أتقنتها ✓
              </button>
            </span>
          </div>
          <Link href={`/lab?module=${card.moduleId}&level=${card.level}`} className="mt-4 inline-block text-sm font-bold" style={{ color: "#5646d6" }}>
            🔬 شاهد هذا الجزء في المجسم ثلاثي الأبعاد
          </Link>
        </>
      ) : (
        <p className="mt-10 rounded-2xl bg-white p-8 text-center text-slate-500">لا توجد بطاقات مطابقة. أحسنت، لقد أتقنت كل بطاقات هذه الوحدة! 🎉</p>
      )}
    </main>
  );
}
