"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import AtlasView from "@/components/atlas/AtlasView";
import {
  curriculumModules,
  microscopyLabels,
  searchCurriculum,
  type CurriculumModule,
  type DiveLevel,
  type ModuleId,
} from "@/data/curriculumData";

function LessonCard({
  m,
  l,
  open,
  studied,
  onToggle,
  onStudied,
  onAtlas,
  showModule,
}: {
  m: CurriculumModule;
  l: DiveLevel;
  open: boolean;
  studied: boolean;
  onToggle: () => void;
  onStudied: () => void;
  onAtlas: () => void;
  showModule: boolean;
}) {
  return (
    <article className="overflow-hidden rounded-3xl border bg-white transition" style={{ borderColor: open ? "#6d5ce8" : "#e4e1f5" }}>
      <button onClick={onToggle} className="flex w-full items-center gap-4 p-5 text-right">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl text-sm font-extrabold text-white" style={{ background: "#6d5ce8" }}>
          {l.order}
        </span>
        <span className="min-w-0 flex-1">
          {showModule && (
            <span className="mb-1 block text-xs" style={{ color: "#6d5ce8" }}>
              {m.icon} {m.title}
            </span>
          )}
          <span className="block text-lg font-bold">{l.title}</span>
          <span className="text-xs text-slate-500" dir="ltr">
            {l.zoomLevel}
          </span>
        </span>
        {studied && <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-600">✓ تمت دراسته</span>}
        <span className="text-slate-500">{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="space-y-4 border-t border-[#e4e1f5] p-5">
          <section>
            <h4 className="mb-1 text-sm font-bold text-slate-600">الوصف العلمي</h4>
            <p className="leading-8">{l.description}</p>
          </section>
          <section className="rounded-2xl p-4" style={{ background: "#f1effd" }}>
            <h4 className="mb-1 text-sm font-bold" style={{ color: "#6d5ce8" }}>
              الوظيفة الحيوية
            </h4>
            <p className="leading-8">{l.vitalFunction}</p>
          </section>
          <section>
            <h4 className="mb-2 text-sm font-bold text-slate-600">المصطلحات المفتاحية</h4>
            <div className="flex flex-wrap gap-2">
              {l.keywords.map((k) => (
                <span key={k} className="rounded-full border border-[#e4e1f5] bg-white px-3 py-1 text-xs">
                  {k}
                </span>
              ))}
            </div>
          </section>
          <p className="text-xs text-slate-500">
            📐 {l.realSize} · 🔭 {microscopyLabels[l.microscopyType]}
          </p>
          <section className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
            <h4 className="mb-1 text-sm font-bold text-amber-800">🎯 سؤال للتفكير</h4>
            <p className="leading-8 text-amber-900">{l.challengeQuestion}</p>
          </section>
          <div className="flex flex-wrap gap-3">
            <Link
              href={`/teacher?module=${m.id}&level=${l.order}`}
              className="rounded-xl bg-gradient-to-l from-[#7b6cf0] to-[#5646d6] px-4 py-2 text-sm font-bold text-white transition hover:brightness-110"
            >
              🎓 اسأل الأستاذ عن هذا الدرس
            </Link>
            {m.id === "nervous-regulation" && (l.order === 3 || l.order === 4) && (
              <button onClick={onAtlas} className="rounded-xl border border-[#6d5ce8]/40 bg-[#f1effd] px-4 py-2 text-sm font-bold text-[#5646d6] transition hover:bg-[#e4e0fb]">
                🧩 افتح في الأطلس التفاعلي
              </button>
            )}
            <button onClick={onStudied} className="rounded-xl border border-[#e4e1f5] bg-white px-4 py-2 text-sm font-semibold transition hover:bg-[#f1effd]">
              {studied ? "إلغاء علامة الدراسة" : "✓ وضع علامة: درستُه"}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}

export default function LessonsView({ initialView = "lessons", initialAtlasTab = "neuron" }: { initialView?: "lessons" | "atlas"; initialAtlasTab?: "neuron" | "synapse" }) {
  const [atlasTab, setAtlasTab] = useState<"neuron" | "synapse">(initialAtlasTab);
  const [view, setView] = useState<"lessons" | "atlas">(initialView);
  const [moduleId, setModuleId] = useState<ModuleId>(curriculumModules[0].id);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [studied, setStudied] = useState<Record<string, boolean>>({});

  const searching = q.trim().length > 0;
  const items = useMemo(() => {
    if (searching) return searchCurriculum(q);
    const m = curriculumModules.find((x) => x.id === moduleId)!;
    return m.levels.map((l) => ({ module: m, level: l }));
  }, [q, moduleId, searching]);

  const totalStudied = Object.values(studied).filter(Boolean).length;

  return (
    <main className="mx-auto max-w-6xl px-5 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold">📚 الدروس</h1>
          <p className="mt-1 text-slate-500">كل وحدات المنهاج والأطلس التفاعلي في مكان واحد</p>
        </div>
        <span className="rounded-full border border-[#e4e1f5] bg-white px-4 py-1.5 text-sm">
          المدروس: <b className="text-[#6d5ce8]">{totalStudied}</b> / 30
        </span>
      </div>

      <div role="tablist" aria-label="عرض الدروس" className="mt-6 inline-flex rounded-2xl border border-[#e4e1f5] bg-white p-1">
        {([
          { id: "lessons", label: "📖 الدروس" },
          { id: "atlas", label: "🧩 الأطلس التفاعلي" },
        ] as const).map((v) => (
          <button
            key={v.id}
            role="tab"
            aria-selected={view === v.id}
            onClick={() => setView(v.id)}
            className={`rounded-xl px-5 py-2 text-sm font-bold transition ${view === v.id ? "bg-[#6d5ce8] text-white shadow-md shadow-violet-300/60" : "text-slate-600 hover:bg-[#f1effd]"}`}
          >
            {v.label}
          </button>
        ))}
      </div>

      {view === "atlas" ? (
        <div className="mt-6">
          <AtlasView key={atlasTab} initialTab={atlasTab} />
        </div>
      ) : (
        <>
      <input
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="ابحث عن مصطلح أو درس... مثل: الأنسولين، نيكليوزوم، بازلت"
        className="mt-6 w-full rounded-2xl border border-[#e4e1f5] bg-white px-5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-[#6d5ce8]"
      />

      {!searching && (
        <div className="mt-5 flex gap-2 overflow-x-auto pb-2">
          {curriculumModules.map((m) => {
            const done = m.levels.filter((l) => studied[l.id]).length;
            return (
              <button
                key={m.id}
                onClick={() => {
                  setModuleId(m.id);
                  setOpen(null);
                }}
                className="shrink-0 rounded-2xl border px-4 py-2 text-sm font-semibold transition"
                style={{
                  borderColor: moduleId === m.id ? "#6d5ce8" : "#e4e1f5",
                  background: moduleId === m.id ? "#ede9fe" : "#ffffff", color: moduleId === m.id ? "#4c3fc4" : "#475569",
                }}
              >
                {m.icon} {m.title}
                <span className="mr-2 text-xs text-slate-500">{done}/5</span>
              </button>
            );
          })}
        </div>
      )}

      {searching && <p className="mt-4 text-sm text-slate-500">{items.length} نتيجة</p>}

      <div className="mt-5 space-y-4">
        {items.map(({ module: m, level: l }) => (
          <LessonCard
            key={l.id}
            m={m}
            l={l}
            showModule={searching}
            open={open === l.id}
            studied={!!studied[l.id]}
            onToggle={() => setOpen(open === l.id ? null : l.id)}
            onStudied={() => setStudied((s) => ({ ...s, [l.id]: !s[l.id] }))}
            onAtlas={() => {
              setAtlasTab(l.order === 4 ? "synapse" : "neuron");
              setView("atlas");
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        ))}
        {items.length === 0 && <p className="py-16 text-center text-slate-500">لا توجد نتائج مطابقة.</p>}
      </div>
        </>
      )}
    </main>
  );
}