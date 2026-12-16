import Link from "next/link";
import { curriculumModules, getAllKeywords, TOTAL_LEVELS, TOTAL_MODULES } from "@/data/curriculumData";

const features = [
  { href: "/lab", icon: "🔬", title: "مختبر الغوص", text: "انزل من العضوية حتى الجزيء عبر 5 مستويات تكبير لكل وحدة.", color: "#6d5ce8" },
  { href: "/lessons", icon: "📚", title: "الدروس والأطلس التفاعلي", text: "جميع الوحدات والمستويات مع البحث وتتبع ما درسته، والأطلس التفاعلي بجانبها: انقر على أي جزء ليظهر شرحه ورسمته، مع محاكاة متحركة للمشبك العصبي.", color: "#8b7cf6" },
  { href: "/teacher", icon: "🎓", title: "الأستاذ الذكي", text: "دردشة مع أستاذ يشرح بالمصطلحات الرسمية ويختبرك ويصحح إجاباتك.", color: "#a78bfa" },
  { href: "/lessons?view=atlas", icon: "🧩", title: "جرّب الأطلس مباشرة", text: "العصبون التفاعلي ومحاكاة المشبك العصبي خطوة بخطوة.", color: "#c4b5fd" },
];

export default function Home() {
  return (
    <main className="relative mx-auto max-w-6xl px-5 py-10">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10"
        style={{ background: "radial-gradient(50rem 30rem at 85% -10%, #6d5ce822, transparent 60%), radial-gradient(40rem 25rem at 0% 100%, #a78bfa22, transparent 60%)" }}
      />

      <section className="py-8 text-center">
        <p className="mb-3 inline-block rounded-full border border-[#e4e1f5] bg-white px-4 py-1 text-xs text-[#6d5ce8]">منصة علوم الطبيعة والحياة · 2 ثانوي علوم تجريبية</p>
        <h1 className="text-4xl font-extrabold leading-tight sm:text-6xl">
          تعلّم الأحياء <span className="bg-gradient-to-l from-[#6d5ce8] via-[#7b6cf0] to-[#a78bfa] bg-clip-text text-transparent">بالغوص والتجربة</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl leading-8 text-slate-600">
          {TOTAL_MODULES} وحدات، {TOTAL_LEVELS} مستوى غوص، أكثر من {getAllKeywords().length} مصطلحاً علمياً رسمياً، وأستاذ ذكي يرافقك في كل خطوة.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/lessons?view=atlas" className="rounded-2xl bg-gradient-to-l from-[#7b6cf0] to-[#5646d6] px-6 py-3 text-sm font-bold text-white shadow-lg transition hover:brightness-110">
            جرّب الأطلس التفاعلي
          </Link>
          <Link href="/teacher" className="rounded-2xl border border-[#e4e1f5] bg-white px-6 py-3 text-sm font-bold text-[#5646d6] transition hover:bg-[#f1effd]">
            اسأل الأستاذ
          </Link>
        </div>
      </section>

      <section className="mt-6 grid gap-5 sm:grid-cols-2">
        {features.map((f) => (
          <Link key={f.href} href={f.href} className="group relative overflow-hidden rounded-3xl border border-[#e4e1f5] bg-white p-6 transition hover:-translate-y-1 hover:border-[#e4e1f5]">
            <div aria-hidden className="absolute -left-10 -top-10 h-36 w-36 rounded-full opacity-20 blur-3xl transition group-hover:opacity-40" style={{ background: f.color }} />
            <div className="relative">
              <span className="text-4xl">{f.icon}</span>
              <h2 className="mt-3 text-xl font-bold">{f.title}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">{f.text}</p>
            </div>
          </Link>
        ))}
      </section>

      <section className="mt-12">
        <h2 className="mb-4 text-lg font-bold">الوحدات الست</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {curriculumModules.map((m) => (
            <Link
              key={m.id}
              href="/lessons"
              className="flex items-center gap-4 rounded-2xl border border-[#e4e1f5] bg-white p-4 transition hover:bg-[#f1effd]"
            >
              <span className="grid h-12 w-12 place-items-center rounded-xl text-2xl" style={{ background: "#ede9fe" }}>
                {m.icon}
              </span>
              <span>
                <span className="block font-bold">{m.title}</span>
                <span className="text-xs text-slate-500">{m.domain}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}