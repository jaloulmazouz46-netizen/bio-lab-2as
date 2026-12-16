"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const items = [
  { href: "/", label: "الرئيسية", icon: "🏠" },
  { href: "/lab", label: "مختبر الغوص", icon: "🔬" },
  { href: "/lessons", label: "الدروس", icon: "📚" },
  { href: "/teacher", label: "الأستاذ الذكي", icon: "🎓" },
  { href: "/quiz", label: "الاختبارات", icon: "📝" },
  { href: "/flashcards", label: "بطاقات المراجعة", icon: "🃏" },
];

const soon = [
  { label: "بنك البكالوريا", icon: "🏛️" },
  { label: "الإنجازات", icon: "🏆" },
];

export default function Sidebar() {
  const pathname = usePathname();
  // الأطلس التفاعلي صار جزءاً من صفحة الدروس، فيبقى زر «الدروس» مفعلاً عند فتحه
  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/lessons") return pathname.startsWith("/lessons") || pathname.startsWith("/atlas");
    return pathname.startsWith(href);
  };

  return (
    <>
      {/* الشريط الجانبي (حاسوب) */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col border-l border-[#e4e1f5] bg-white p-4 md:flex">
        <Link href="/" className="mb-6 flex items-center gap-3 px-2 pt-2">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-[#7b6cf0] to-[#5646d6] text-xl text-white shadow-lg shadow-violet-300/50">🔬</span>
          <span>
            <span className="block text-lg font-extrabold leading-none text-[#1e1b4b]" dir="ltr">
              Bio-Lab 2AS
            </span>
            <span className="text-[11px] text-slate-500">علوم الطبيعة والحياة</span>
          </span>
        </Link>

        <nav className="space-y-1">
          {items.map((it) => (
            <Link
              key={it.href}
              href={it.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                isActive(it.href) ? "bg-[#6d5ce8] text-white shadow-md shadow-violet-300/60" : "text-slate-600 hover:bg-[#f1effd] hover:text-[#5646d6]"
              }`}
            >
              <span className="text-lg">{it.icon}</span>
              {it.label}
            </Link>
          ))}
        </nav>

        <p className="mb-2 mt-8 px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">قريباً</p>
        <div className="space-y-1">
          {soon.map((it) => (
            <div key={it.label} className="flex cursor-not-allowed items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-400">
              <span className="text-lg opacity-60">{it.icon}</span>
              {it.label}
              <span className="mr-auto rounded-full bg-[#f1effd] px-2 py-0.5 text-[10px] text-[#6d5ce8]">قريباً</span>
            </div>
          ))}
        </div>

        <div className="mt-auto rounded-2xl bg-[#f1effd] p-3 text-xs leading-6 text-[#4c3fc4]">
          السنة الثانية ثانوي
          <br />
          شعبة العلوم التجريبية
        </div>
      </aside>

      {/* شريط سفلي (هاتف) */}
      <nav className="fixed inset-x-0 bottom-0 z-50 flex justify-around border-t border-[#e4e1f5] bg-white/95 px-2 py-2 backdrop-blur md:hidden">
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className={`flex flex-col items-center gap-0.5 rounded-lg px-2 py-1 text-[10px] ${isActive(it.href) ? "font-bold text-[#6d5ce8]" : "text-slate-500"}`}
          >
            <span className="text-xl">{it.icon}</span>
            {it.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
