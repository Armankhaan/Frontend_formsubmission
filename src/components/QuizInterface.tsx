import React, { useEffect, useState } from "react";
import { api } from "../lib/api";
import type { Question as ApiQuestion } from "../types";

type SubmitResponse = {
  id: string;
  email: string;
  score: number;           // total 4/5 counts
  total: number;           // total answers
  title?: string | null;   // Arabic title chosen on server
  winner_category?: string | null;
};

// Extend the API type only to allow question_ar + options_ar coming from backend
type Question = ApiQuestion & {
  question_ar?: string | null;
  options_ar?: string[] | string | null;
};

// helper: parse array that might arrive as a JSON string
function parseMaybeJsonArray(v: unknown): string[] | null {
  if (!v) return null;
  if (Array.isArray(v)) return v as string[];
  if (typeof v === "string") {
    try {
      const parsed = JSON.parse(v);
      return Array.isArray(parsed) ? (parsed as string[]) : null;
    } catch {
      return null;
    }
  }
  return null;
}

export default function QuizInterface() {
  const [email, setEmail] = useState("");
  const [lang, setLang] = useState<"en" | "ar">("en");

  const [categories, setCategories] = useState<string[]>([]);
  const [categoryIndex, setCategoryIndex] = useState(0);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [answersForCategory, setAnswersForCategory] = useState<Record<string, number>>({});
  const [allAnswers, setAllAnswers] = useState<{question_id: string; selected_index: number; category: string;}[]>([]);

  const [loadingCats, setLoadingCats] = useState(true);
  const [loadingQs, setLoadingQs] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");

  // result shown on thank-you
  const [resultScore, setResultScore] = useState<number>(0);
  const [resultTotal, setResultTotal] = useState<number>(0);
  const [resultTitle, setResultTitle] = useState<string>("");

  const currentCategory = categories[categoryIndex] || "";

  // Load categories
  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get<string[]>("/questions/categories");
        setCategories(data || []);
      } catch (e: any) {
        setError(e?.response?.data?.message || "Failed to load categories");
      } finally {
        setLoadingCats(false);
      }
    })();
  }, []);

  // Load questions for current category (normalize options_ar if it’s a JSON string)
  useEffect(() => {
    if (!currentCategory) return;
    setLoadingQs(true);
    setAnswersForCategory({});
    (async () => {
      try {
        const { data } = await api.get<Question[]>("/questions", {
          params: { category: currentCategory, order: "asc" },
        });
        const normalized = (data || []).map((q) => {
          const parsedAr = parseMaybeJsonArray(q.options_ar);
          return { ...q, options_ar: parsedAr ?? q.options_ar ?? null };
        });
        setQuestions(normalized);
      } catch (e: any) {
        setError(e?.response?.data?.message || "Failed to load questions");
        setQuestions([]);
      } finally {
        setLoadingQs(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentCategory]);

  const allAnsweredThisCategory =
    questions.length > 0 && questions.every(q => answersForCategory[q.id] !== undefined);

  const handleSelect = (qid: string, idx: number) => {
    setAnswersForCategory(prev => ({ ...prev, [qid]: idx }));
  };

  const commitCategoryAndNext = () => {
    if (!allAnsweredThisCategory || !currentCategory) return;
    const block = questions.map(q => ({
      question_id: q.id,
      selected_index: answersForCategory[q.id],
      category: currentCategory
    }));
    setAllAnswers(prev => [...prev, ...block]);

    if (categoryIndex < categories.length - 1) {
      setCategoryIndex(i => i + 1);
    } else {
      submitAll([...allAnswers, ...block]);
    }
  };

  const submitAll = async (payload: {question_id: string; selected_index: number; category: string;}[]) => {
    if (!email.trim()) {
      setError(lang === "ar" ? "الرجاء إدخال البريد الإلكتروني" : "Please enter your email.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const { data } = await api.post<SubmitResponse>("/public/quiz/submit", { email, answers: payload });
      setResultScore(data?.score ?? 0);
      setResultTotal(data?.total ?? payload.length);
      setResultTitle(data?.title || "");
      setSubmitted(true);
    } catch (e: any) {
      setError(e?.response?.data?.message || (lang === "ar" ? "فشل الإرسال." : "Submission failed."));
    } finally {
      setSubmitting(false);
    }
  };

  // Loading
  if (loadingCats) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-blue" />
      </div>
    );
  }

  // Submitted (show score + title)
  if (submitted) {
    const pct = resultTotal > 0 ? Math.round((resultScore / resultTotal) * 100) : 0;
    return (
      <div className={`max-w-3xl mx-auto card p-8 text-center ${lang === "ar" ? "dir-rtl font-ar" : "dir-ltr"}`}>
        <h2 className="text-3xl font-bold text-brand-dark mb-2">شكراً • Thank you!</h2>
        <p className="text-brand-dark/90 mt-2 font-bold">
          Grab a card to know the most value that you represent. <br />
          اسحب البطاقه واعرف اكثر عن القيمه اللي تمثلك
        </p>

        <div className="mt-4 inline-flex items-center justify-center gap-6 bg-brand-mist rounded-2xl px-5 py-3">
          {/* <div className="text-left">
            <div className="text-sm text-brand-dark/70">{lang === "ar" ? "النتيجة" : "Score"}</div>
            <div className="text-xl font-bold text-brand-dark">{resultScore}/{resultTotal} · {pct}%</div>
          </div> */}
          {resultTitle && (
            <div className="text-left">
              <div className="text-sm text-brand-dark/70">{lang === "ar" ? "اللقب" : "Title"}</div>
              <div className="text-lg font-semibold text-brand-violet">{resultTitle}</div>
            </div>
          )}
        </div>

        <button
          className="btn-primary mt-6"
          onClick={() => {
            setEmail("");
            setLang("en");
            setCategoryIndex(0);
            setAllAnswers([]);
            setAnswersForCategory({});
            setSubmitted(false);
            setResultScore(0);
            setResultTotal(0);
            setResultTitle("");
          }}
        >
          {lang === "ar" ? "بدء من جديد" : "Start Again"}
        </button>
      </div>
    );
  }

  // Main UI
  return (
    <div className={`max-w-3xl mx-auto card p-6 sm:p-8 ${lang === "ar" ? "dir-rtl font-ar" : "dir-ltr"}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-brand-dark">Values Quiz</h1>
        <div className="flex items-center gap-2">
          <label className="text-sm text-brand-dark/80">{lang === "ar" ? "اللغة" : "Language"}</label>
          <select
            value={lang}
            onChange={(e) => setLang(e.target.value as "en"|"ar")}
            className="border rounded-xl px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-brand-blue"
          >
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </select>
        </div>
      </div>

      {/* Email */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-brand-dark mb-1">
          {lang === "ar" ? "البريد الإلكتروني (مطلوب)" : "Email (required)"}
        </label>
        <input
          type="email"
          value={email}
          onChange={(e)=>setEmail(e.target.value)}
          className="w-full border rounded-2xl px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-blue"
          placeholder={lang === "ar" ? "name@example.com" : "you@example.com"}
          required
        />
      </div>

      {/* Progress */}
      {categories.length > 0 && (
        <div className="mb-4 text-sm text-brand-dark/70">
          {lang === "ar" ? "الفئة" : "Category"} {categoryIndex + 1} {lang === "ar" ? "من" : "of"} {categories.length}
        </div>
      )}

      {error && (
        <div className="mb-4 rounded-xl border border-red-200 bg-red-50 text-red-800 p-3">
          {error}
        </div>
      )}

      {/* Questions */}
      {loadingQs ? (
        <div className="py-12 flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-brand-blue" />
        </div>
      ) : (
        <>
          {questions.length === 0 ? (
            <div className="text-brand-dark/70">
              {lang === "ar" ? "لا توجد أسئلة." : "No questions found for this category."}
            </div>
          ) : (
            <div className="space-y-5">
              {questions.map((q, idx) => {
                const arOpts = parseMaybeJsonArray(q.options_ar);
                const useArabic = lang === "ar" && arOpts && arOpts.length === q.options.length;
                const opts = useArabic ? arOpts! : q.options;

                return (
                  <div key={q.id} className="border rounded-2xl p-4 hover:shadow-card transition-shadow">
                    <div className="mb-3">
                      <span className="text-sm text-brand-dark/50 mr-2">Q{idx + 1}.</span>
                      <span className="font-semibold text-brand-dark">
                        {lang === "ar" && q.question_ar ? q.question_ar : q.question}
                      </span>
                    </div>
                    <div className="space-y-2">
                      {opts.map((opt, i) => {
                        const checked = answersForCategory[q.id] === i;
                        return (
                          <label
                            key={i}
                            className={`flex items-center gap-3 cursor-pointer rounded-xl border px-3 py-2
                              ${checked ? "bg-brand-mist border-brand-blue" : "hover:bg-gray-50 border-gray-200"}`}
                          >
                            <input
                              type="radio"
                              name={`q-${q.id}`}
                              value={i}
                              checked={checked}
                              onChange={() => handleSelect(q.id, i)}
                              className="accent-brand-blue"
                            />
                            <span className="text-brand-dark/90">{opt}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="mt-6 flex justify-end">
            <button
              onClick={commitCategoryAndNext}
              disabled={!allAnsweredThisCategory || !email || submitting}
              className={`rounded-2xl px-6 py-2 font-semibold text-white transition-colors
                 ${(!allAnsweredThisCategory || !email || submitting)
                   ? "bg-gray-300 cursor-not-allowed"
                   : "bg-brand-dark hover:bg-brand-blue"}`}
            >
              {categoryIndex < categories.length - 1
                ? (lang === "ar" ? "الفئة التالية" : "Next Category")
                : (submitting ? (lang === "ar" ? "جارٍ الإرسال..." : "Submitting...") : (lang === "ar" ? "إرسال الكل" : "Submit All"))}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
