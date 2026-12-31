"use client";

import { useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { submitQuizAction } from "@/lib/actions/learning";

export type QuizQuestionData = { id: string; question: string; options: string[] };

export default function QuizForm({
  quizId,
  programSlug,
  questions,
  previousAttempts,
}: {
  quizId: string;
  programSlug: string;
  questions: QuizQuestionData[];
  previousAttempts: { score: number; total: number; passed: boolean; createdAt: Date }[];
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [result, setResult] = useState<{ score: number; total: number; passed: boolean } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (Object.keys(answers).length < questions.length) {
      setError("Veuillez répondre à toutes les questions avant de valider.");
      return;
    }
    setPending(true);
    setError(null);
    const fd = new FormData();
    fd.set("quizId", quizId);
    fd.set("programSlug", programSlug);
    fd.set("answers", JSON.stringify(answers));
    const res = await submitQuizAction(fd);
    setPending(false);
    if (res?.error) setError(res.error);
    else if (res?.ok) setResult({ score: res.score, total: res.total, passed: res.passed });
  }

  return (
    <div>
      {previousAttempts.length > 0 && (
        <p className="mb-4 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800 ring-1 ring-blue-100">
          Dernière tentative : {previousAttempts[0].score}/{previousAttempts[0].total} — {previousAttempts[0].passed ? "Réussi ✓" : "Non réussi (seuil : 60 %)"}
        </p>
      )}
      {result && (
        <div className={`mb-4 flex items-start gap-2 rounded-xl px-4 py-3 text-sm font-medium ring-1 ${result.passed ? "bg-emerald-50 text-emerald-700 ring-emerald-200" : "bg-amber-50 text-amber-700 ring-amber-200"}`}>
          {result.passed ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <XCircle className="mt-0.5 h-4 w-4 shrink-0" />}
          Score : {result.score}/{result.total} — {result.passed ? "Félicitations, quiz réussi !" : "Score insuffisant (60 % requis). Réessayez !"}
        </div>
      )}
      {error && <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700 ring-1 ring-red-200">{error}</p>}
      <form onSubmit={submit} className="space-y-6">
        {questions.map((q, qi) => (
          <fieldset key={q.id}>
            <legend className="font-bold text-[#0B1F3A]">{qi + 1}. {q.question}</legend>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {q.options.map((opt, oi) => (
                <label key={oi} className={`flex cursor-pointer items-center gap-2 rounded-xl border px-4 py-2.5 text-sm transition ${answers[q.id] === oi ? "border-blue-500 bg-blue-50 font-semibold text-blue-800" : "border-slate-200 bg-white text-slate-700 hover:border-blue-300"}`}>
                  <input type="radio" name={q.id} checked={answers[q.id] === oi} onChange={() => setAnswers((a) => ({ ...a, [q.id]: oi }))} className="accent-blue-600" />
                  {opt}
                </label>
              ))}
            </div>
          </fieldset>
        ))}
        <button disabled={pending} className="flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-60">
          {pending && <Loader2 className="h-4 w-4 animate-spin" />} Valider mes réponses
        </button>
      </form>
    </div>
  );
}
