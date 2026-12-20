"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { QUIZ_QUESTIONS, quizTitle, type QuizKind } from "@/lib/quiz-titles";

const SITE_URL = "https://yuho-nenshu.com";
// 正解・不正解を見せてから次の問題へ進むまでの時間
const REVEAL_MS = 1300;

/** 4択クイズ1問分 */
export type QuizQuestion = {
  key: string;
  /** 問題文（会社名や数字など） */
  prompt: ReactNode;
  options: { id: string; label: string }[];
  answerId: string;
  /** 不正解のときに出す「正解は◯◯」の◯◯ */
  answerLabel: string;
  /** 答え合わせ一覧の1行 */
  review: { href: string; name: string; sub: string; value: string };
};

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

type Result = { question: QuizQuestion; picked: string | null; correct: boolean };

export function QuizEngine({
  kind,
  heading,
  lead,
  shareLabel,
  buildQuestions,
  optionColumns = 2,
  secondsPerQuestion,
  durationLabel,
}: {
  kind: QuizKind;
  heading: string;
  lead: ReactNode;
  /** シェア文に入れるクイズ名 */
  shareLabel: string;
  buildQuestions: () => QuizQuestion[];
  optionColumns?: 1 | 2;
  secondsPerQuestion: number;
  /** スタート画面の「全10問・約40秒」 */
  durationLabel: string;
}) {
  const limitMs = secondsPerQuestion * 1000;
  const [phase, setPhase] = useState<"intro" | "playing" | "done">("intro");
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const [revealed, setRevealed] = useState<Result | null>(null);
  const [timeLeft, setTimeLeft] = useState(limitMs);
  const [elapsedMs, setElapsedMs] = useState(0);
  const startedAt = useRef(0);
  const questionStartedAt = useRef(0);

  const start = () => {
    setQuestions(buildQuestions());
    setIndex(0);
    setResults([]);
    setRevealed(null);
    setTimeLeft(limitMs);
    startedAt.current = Date.now();
    questionStartedAt.current = Date.now();
    setPhase("playing");
  };

  const answer = useCallback(
    (picked: string | null) => {
      if (revealed || phase !== "playing") return;
      const question = questions[index];
      if (!question) return;
      const result: Result = { question, picked, correct: picked === question.answerId };
      setRevealed(result);
      setResults((prev) => [...prev, result]);
    },
    [revealed, phase, questions, index]
  );

  // 制限時間のカウントダウン
  useEffect(() => {
    if (phase !== "playing" || revealed) return;
    const timer = setInterval(() => {
      const left = limitMs - (Date.now() - questionStartedAt.current);
      if (left <= 0) {
        setTimeLeft(0);
        answer(null);
      } else {
        setTimeLeft(left);
      }
    }, 100);
    return () => clearInterval(timer);
  }, [phase, revealed, answer, limitMs]);

  // 答え合わせを少し見せてから次の問題へ
  useEffect(() => {
    if (!revealed) return;
    const timer = setTimeout(() => {
      if (index + 1 >= questions.length) {
        setElapsedMs(Date.now() - startedAt.current);
        setPhase("done");
      } else {
        setIndex((i) => i + 1);
        setTimeLeft(limitMs);
        questionStartedAt.current = Date.now();
      }
      setRevealed(null);
    }, REVEAL_MS);
    return () => clearTimeout(timer);
  }, [revealed, index, questions.length, limitMs]);

  if (phase === "intro") {
    return (
      <div className="bg-white border-[1.5px] border-[var(--color-border)] rounded-2xl px-6 py-8 sm:px-10 text-center">
        <p className="text-[15px] font-bold text-[var(--color-primary)]">{durationLabel}</p>
        <h2 className="text-2xl sm:text-3xl font-black text-[var(--color-text)] mt-2">{heading}</h2>
        <div className="text-[14.5px] text-[var(--color-text-body)] mt-4 leading-relaxed">{lead}</div>
        <button
          onClick={start}
          className="mt-7 inline-flex items-center justify-center px-10 py-4 rounded-xl bg-[var(--color-primary)] text-white text-lg font-black hover:bg-[var(--color-primary-dark)] transition-colors"
        >
          スタート
        </button>
      </div>
    );
  }

  if (phase === "done") {
    const score = results.filter((r) => r.correct).length;
    const { title, comment } = quizTitle(score, kind);
    const resultPath = kind === "salary" ? "/quiz/result" : "/quiz/company/result";
    const shareUrl = `${SITE_URL}${resultPath}/${score}`;
    const shareText = `${shareLabel}で${QUIZ_QUESTIONS}問中${score}問正解！称号は「${title}」でした。あなたは何問わかる？`;
    return (
      <div className="space-y-6">
        <div className="bg-white border-[1.5px] border-[var(--color-border)] rounded-2xl px-6 py-8 sm:px-10 text-center">
          <p className="text-sm text-[var(--color-text-muted)]">
            {Math.round(elapsedMs / 1000)}秒で全{QUIZ_QUESTIONS}問に回答
          </p>
          <p className="mt-2 flex items-baseline justify-center gap-2">
            <span className="text-7xl font-black text-[var(--color-primary)] leading-none">{score}</span>
            <span className="text-xl font-bold text-[var(--color-text-body)]">/ {QUIZ_QUESTIONS}問正解</span>
          </p>
          <p className="text-2xl font-black text-[var(--color-text)] mt-4">{title}</p>
          <p className="text-[14.5px] text-[var(--color-text-muted)] mt-1">{comment}</p>
          <div className="flex gap-2 flex-wrap justify-center mt-6">
            <a
              href={`https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}&hashtags=${encodeURIComponent(shareLabel)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-5 py-3 rounded-xl bg-black text-white text-sm font-bold hover:bg-gray-800 transition-colors"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
              結果をXでシェア
            </a>
            <button
              onClick={start}
              className="px-5 py-3 rounded-xl border-[1.5px] border-[var(--color-border-input)] text-sm font-bold text-[var(--color-text)] hover:bg-[var(--color-surface-section)] transition-colors"
            >
              別の10問で再挑戦
            </button>
          </div>
        </div>

        <div className="bg-white border-[1.5px] border-[var(--color-border)] rounded-2xl px-5 py-6 sm:px-8">
          <h2 className="text-[17px] font-black text-[var(--color-text)]">答え合わせ</h2>
          <p className="text-[13px] text-[var(--color-text-faint)] mt-1">
            会社名から、年収の推移や同業他社との比較を見られます
          </p>
          <ul className="mt-4 divide-y divide-[var(--color-border-subtle)]">
            {results.map(({ question, picked, correct }) => {
              const pickedLabel =
                picked === null
                  ? "時間切れ"
                  : question.options.find((o) => o.id === picked)?.label ?? "";
              return (
                <li key={question.key} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      prefetch={false}
                      href={question.review.href}
                      className="font-bold text-[var(--color-primary)] hover:underline"
                    >
                      {question.review.name}
                    </Link>
                    <p className="text-[12.5px] text-[var(--color-text-faint)]">
                      {question.review.sub}
                      {!correct && <> ・あなたの回答 {pickedLabel}</>}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-black text-[var(--color-text)]">{question.review.value}</p>
                    <p
                      className={`text-[12.5px] font-bold ${correct ? "text-[var(--color-primary)]" : "text-[var(--color-text-faint)]"}`}
                    >
                      {correct ? "正解" : "不正解"}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    );
  }

  const question = questions[index];
  if (!question) return null;
  const score = results.filter((r) => r.correct).length;
  const ratio = timeLeft / (limitMs);

  return (
    <div className="bg-white border-[1.5px] border-[var(--color-border)] rounded-2xl px-5 py-6 sm:px-10 sm:py-8">
      <div className="flex justify-between text-sm font-bold text-[var(--color-text-muted)]">
        <span>
          第{index + 1}問 / {QUIZ_QUESTIONS}
        </span>
        <span>正解 {score}</span>
      </div>
      <div className="h-2 rounded-full bg-[var(--color-primary-softer4)] overflow-hidden mt-3">
        <div
          className="h-full rounded-full bg-[var(--color-primary)]"
          style={{ width: `${Math.max(0, ratio) * 100}%`, transition: "width 100ms linear" }}
        />
      </div>

      <div className="text-center mt-7">{question.prompt}</div>

      <div className={`grid gap-3 mt-6 ${optionColumns === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
        {question.options.map((option) => {
          let style =
            "border-[var(--color-border-input)] bg-white text-[var(--color-text)] hover:bg-[var(--color-surface-section)]";
          if (revealed) {
            if (option.id === question.answerId) {
              style = "border-[var(--color-primary)] bg-[var(--color-primary)] text-white";
            } else if (option.id === revealed.picked) {
              style =
                "border-[var(--color-border-input)] bg-[var(--color-surface-section)] text-[var(--color-text-faint)] line-through";
            } else {
              style = "border-[var(--color-border)] bg-white text-[var(--color-text-faint)]";
            }
          }
          return (
            <button
              key={option.id}
              onClick={() => answer(option.id)}
              disabled={!!revealed}
              className={`rounded-xl border-[1.5px] px-3 py-4 font-black transition-colors ${optionColumns === 2 ? "text-lg sm:text-xl" : "text-[16px] sm:text-lg"} ${style}`}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <p className="text-center text-sm font-bold mt-5 min-h-5" aria-live="polite">
        {revealed &&
          (revealed.correct ? (
            <span className="text-[var(--color-primary)]">正解！</span>
          ) : (
            <span className="text-[var(--color-text-muted)]">
              {revealed.picked === null ? "時間切れ" : "残念"}。正解は{question.answerLabel}
            </span>
          ))}
      </p>
    </div>
  );
}
