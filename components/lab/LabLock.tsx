"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";

const messages: Record<string, string> = {
  bad: "الرمز غير صحيح. حاول مرة أخرى.",
  wait: "محاولات خاطئة كثيرة. انتظر قليلاً ثم أعد المحاولة.",
  config: "لم يُضبط رمز المختبر على هذا الخادم.",
};

function Form() {
  const params = useSearchParams();
  const e = params.get("e");
  const seconds = params.get("s");
  const msg = e ? (messages[e] ?? null) : null;

  return (
    <form method="POST" action="/api/lab/unlock" className="mt-6 space-y-3">
      <input
        name="pin"
        type="password"
        inputMode="numeric"
        autoComplete="off"
        autoFocus
        required
        placeholder="أدخل رمز الدخول"
        dir="ltr"
        className="w-full rounded-2xl border border-[#e4e1f5] bg-white px-5 py-3 text-center text-lg tracking-[0.4em] outline-none transition placeholder:text-sm placeholder:tracking-normal placeholder:text-slate-400 focus:border-[#6d5ce8]"
      />
      {msg && (
        <p role="alert" className="rounded-xl bg-rose-50 px-4 py-2 text-sm text-rose-700">
          {msg}
          {e === "wait" && seconds ? ` (${seconds} ثانية)` : ""}
        </p>
      )}
      <button type="submit" className="w-full rounded-2xl bg-gradient-to-l from-[#7b6cf0] to-[#5646d6] py-3 text-sm font-bold text-white shadow-lg shadow-violet-300/50 transition hover:brightness-110">
        دخول المختبر
      </button>
    </form>
  );
}

export default function LabLock() {
  return (
    <main className="grid min-h-dvh place-items-center px-5 py-10">
      <div className="w-full max-w-sm rounded-3xl border border-[#e4e1f5] bg-white p-8 text-center shadow-xl shadow-violet-200/60">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#ede9fe] text-3xl">🔒</span>
        <h1 className="mt-4 text-2xl font-extrabold">مختبر الغوص</h1>
        <p className="mt-2 text-sm leading-7 text-slate-500">هذه الواجهة مقفلة. أدخل رمز الدخول للمتابعة.</p>
        <Suspense fallback={null}>
          <Form />
        </Suspense>
      </div>
    </main>
  );
}
