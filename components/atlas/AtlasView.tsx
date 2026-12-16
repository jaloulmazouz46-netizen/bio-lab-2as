"use client";

import { useState } from "react";
import NeuronAtlas from "@/components/atlas/NeuronAtlas";
import SynapseSimulation from "@/components/atlas/SynapseSimulation";

const tabs = [
  { id: "neuron", label: "العصبون التفاعلي", icon: "🧠", desc: "انقر على النقاط المرقّمة لتظهر رسمة مفصلة لكل جزء من العصبون." },
  { id: "synapse", label: "محاكاة المشبك العصبي", icon: "⚡", desc: "تابع خطوة بخطوة نقل الرسالة العصبية عبر المشبك مع الأيونات والمبلغ العصبي." },
] as const;

const planned = [
  "مقطع عرضي للنخاع الشوكي والقوس الانعكاسية",
  "جزر لانغرهانس والخلايا α وβ",
  "المحور الوطائي النخامي التناسلي والرقابة الرجعية",
  "الميتوكوندري والصانعة الخضراء بالتفصيل",
  "النيكليوزوم وجزيئة ADN ثلاثية الأبعاد",
  "الظهرة المحيطية والخندق وحركة الصفائح",
];

export default function AtlasView({ initialTab = "neuron" }: { initialTab?: "neuron" | "synapse" }) {
  const [tab, setTab] = useState<(typeof tabs)[number]["id"]>(initialTab);
  const current = tabs.find((t) => t.id === tab)!;

  return (
    <div>
      <p className="text-slate-500">الأطلس التفاعلي · الوحدة 1: التنظيم العصبي</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className="rounded-full border px-4 py-2 text-sm font-semibold transition"
            style={{
              borderColor: tab === t.id ? "#6d5ce8" : "#e4e1f5",
              background: tab === t.id ? "#ede9fe" : "#ffffff", color: tab === t.id ? "#4c3fc4" : "#475569",
            }}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </div>
      <p className="mb-6 mt-3 text-sm text-slate-600">{current.desc}</p>

      {tab === "neuron" ? <NeuronAtlas /> : <SynapseSimulation />}

      <section className="mt-12 rounded-3xl border border-dashed border-[#e4e1f5] p-6">
        <h2 className="mb-3 font-bold">قريباً في الأطلس</h2>
        <ul className="grid gap-2 text-sm text-slate-500 sm:grid-cols-2">
          {planned.map((p) => (
            <li key={p}>◇ {p}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}