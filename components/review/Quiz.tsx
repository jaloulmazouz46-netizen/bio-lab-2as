"use client";

import { useEffect, useMemo, useState } from "react";
import { curriculumModules } from "@/data/curriculumData";
import { buildPartCards, readStore, shuffle, writeStore, type PartCard } from "@/components/review/reviewData";

const BEST = "biolab.quiz.best";
const COUNT = 10;

interface Question {
  card: PartCard;
  kind: "name" | "role";
  prompt: string;
  options: string[];
  answer: number;
}

/** سؤالان: «أي جزء يوافق الوصف؟» و«ما بنية/وظيفة هذا الجزء؟»، والمشتتات من الوحدة نفسها */
function makeQuestions(all: PartCard[], moduleId: string): Question[] {
  const pool = all.filter((c) => moduleId === "all" || c.moduleId === moduleId);
  const picks = shuffle(pool).slice(0, COUNT);
  return picks.map((card, i) => {
    const sameModule = all.filter((c) => c.moduleId === card.moduleId && c.part !== card.part && c.text !== card.text);
    const kind: "name" | "role" = i % 2 === 0 ? "name" : "role";
    const wrong = shuffle(sameModule).slice(0, 3);
    const correctText = kind === "name" ? card.part : card.text;
    const options = shuffle([correctText, ...wrong.map((w) => (kind === "name" ? w.part : w.text))]);
    return {
      card,
      kind,
      prompt: kind === "name" ? `أي جزء يوافق الوصف التالي؟\n«${card.text}»` : `ما بنية «${card.part}» ووظيفتها؟`,
      options,
      answer: options.indexOf(correctText),
    };
  });
}

export default function Quiz() {
  const all = useMemo(() => buildPartCards(), []);
  const [moduleId, setModuleId] = useState("all");
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [step, setStep] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [best, setBest] = useState<number | null>(null);

  useEffect(() => {
    setBest(readStore<number | null>(BEST, null));
  }, []);

  const start = () => {
    const qs = makeQuestions(all, moduleId);
    setQuestions(qs);
    setStep(0);
    setPicked(null);
    setAnswers([]);
  };

  const finished = questions !== null && step >= questions.length;
  const score = questions ? answers.filter((a, i) => a === questions[i].answer).length : 0;

  useEffect(() => {
    if (!finished || !questions) return;
    const percent = Math.round((score / questions.length) * 100);
    if (best === null || percent > best) {
      setBest(percent);
      writeStore(BEST, percent);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const choose = (i: number) => {
    if (picked !== null || !questions) return;
    setPicked(i);
    setAnswers((a) => [...a, i]);
  };

  const next = () => {
    setPicked(null);
    setStep((s) => s + 1);
  };

  return (
    <main className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="text-3xl font-extrabold">📝 الاختبارات</h1>
      <p className="mt-2 text-sm leading-7 text-slate-600">أسئلة اختيار من متعدد تُولَّد تلقائياً من شرح أجزاء المجسمات في المنهاج، وتتغير في كل محاولة.</p>

      {questions === null && (
        <div className="mt-6 rounded-3xl border border-[#e4e1f5] bg-white p-6">
          <label className="text-sm font-bold" htmlFor="quiz-module">
            اختر الوحدة
          </label>
          <select id="quiz-module" value={moduleId} onChange={(e) => setModuleId(e.target.value)} className="mt-2 w-full rounded-xl border border-[#e4e1f5] bg-white px-3 py-2 text-sm">
            <option value="all">كل الوحدات</option>
            {curriculumModules.map((m) => (
              <option key={m.id} value={m.id}>
                {m.icon} {m.title}
              </option>
            ))}
          </select>
          <button type="button" onClick={start} className="mt-5 w-full rounded-2xl bg-gradient-to-l from-[#7b6cf0] to-[#5646d6] py-3 text-sm font-bold text-white shadow-lg shadow-violet-300/50">
            ابدأ اختباراً من {COUNT} أسئلة
          </button>
          {best !== null && <p className="mt-3 text-center text-xs text-slate-500">أفضل نتيجة سابقة على هذا الجهاز: {best}%</p>}
        </div>
      )}

      {questions && !finished && (
        <div className="mt-6 rounded-3xl border border-[#e4e1f5] bg-white p-6">
          <div className="mb-3 flex items-center justify-between text-xs text-slate-500">
            <span>
              السؤال {step + 1} من {questions.length}
            </span>
            <span>
              {questions[step].card.moduleIcon} {questions[step].card.moduleTitle}
            </span>
          </div>
          <div className="mb-4 h-1.5 overflow-hidden rounded-full bg-[#ede9fe]">
            <div className="h-full rounded-full bg-[#6d5ce8] transition-all" style={{ width: `${(step / questions.length) * 100}%` }} />
          </div>
          <p className="whitespace-pre-line text-lg font-bold leading-9">{questions[step].prompt}</p>
          <div className="mt-4 space-y-2">
            {questions[step].options.map((opt, i) => {
              const correct = i === questions[step].answer;
              const state = picked === null ? "idle" : correct ? "right" : i === picked ? "wrong" : "dim";
              const cls = state === "right" ? "border-emerald-500 bg-emerald-50" : state === "wrong" ? "border-rose-400 bg-rose-50" : state === "dim" ? "border-[#e4e1f5] opacity-60" : "border-[#e4e1f5] hover:border-[#6d5ce8]";
              return (
                <button key={i} type="button" disabled={picked !== null} onClick={() => choose(i)} className={`w-full rounded-2xl border bg-white px-4 py-3 text-right text-sm leading-7 transition ${cls}`}>
                  {opt}
                </button>
              );
            })}
          </div>
          {picked !== null && (
            <div className="mt-4">
              <p className={`rounded-xl px-4 py-3 text-sm leading-7 ${picked === questions[step].answer ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`}>
                {picked === questions[step].answer ? "إجابة صحيحة ✓ " : "إجابة خاطئة. "}
                <b>{questions[step].card.part}</b>: {questions[step].card.text}
              </p>
              <button type="button" onClick={next} className="mt-3 rounded-xl bg-[#5646d6] px-5 py-2 text-sm font-bold text-white">
                {step + 1 === questions.length ? "عرض النتيجة" : "السؤال التالي ←"}
              </button>
            </div>
          )}
        </div>
      )}

      {questions && finished && (
        <div className="mt-6 rounded-3xl border border-[#e4e1f5] bg-white p-6 text-center">
          <p className="text-sm text-slate-500">نتيجتك</p>
          <p className="mt-1 text-5xl font-extrabold" style={{ color: "#5646d6" }}>
            {score} / {questions.length}
          </p>
          <p className="mt-2 text-sm text-slate-600">{score >= 8 ? "ممتاز! تمكّنت من الأجزاء والوظائف." : score >= 5 ? "جيد، راجع الأجزاء التي أخطأت فيها." : "تحتاج إلى مراجعة، جرّب بطاقات المراجعة ثم أعد الاختبار."}</p>
          <ul className="mt-5 space-y-2 text-right text-sm">
            {questions.map((q, i) =>
              answers[i] !== q.answer ? (
                <li key={i} className="rounded-xl bg-rose-50 px-4 py-2 leading-7 text-rose-800">
                  <b>{q.card.part}</b>: {q.card.text}
                </li>
              ) : null,
            )}
          </ul>
          <button type="button" onClick={() => setQuestions(null)} className="mt-6 rounded-2xl bg-gradient-to-l from-[#7b6cf0] to-[#5646d6] px-8 py-3 text-sm font-bold text-white">
            اختبار جديد
          </button>
        </div>
      )}
    </main>
  );
}
