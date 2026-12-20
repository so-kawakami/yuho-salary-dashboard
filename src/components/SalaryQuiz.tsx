"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import type { QuizCompany } from "@/lib/quiz-pool";
import { QUIZ_QUESTIONS, QUIZ_SECONDS_PER_QUESTION, quizTitle } from "@/lib/quiz-titles";

const SITE_URL = "https://yuho-nenshu.com";
// 正解・不正解を見せてから次の問題へ進むまでの時間
const REVEAL_MS = 1300;

type Question = {
  company: QuizCompany;
  options: number[];
  answer: number;
};

type Result = {
  question: Question;
  picked: number | null;
  correct: boolean;
};

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const round10 = (v: number) => Math.round(v / 10) * 10;

// 正解の年収に対して、もっともらしい3つのはずれを作る。
// 正解が4つの中で何番目になるかは均等にばらけさせる（真ん中を選べば当たる、を防ぐ）。
// 選択肢どうしは10%以上（最低60万円）離して、紛らわしすぎないようにする。
const BELOW = [0.85, 0.75, 0.65, 0.55];
const ABOVE = [1.15, 1.3, 1.45, 1.6];

function makeOptions(salary: number): { options: number[]; answer: number } {
  const answer = round10(salary);
  const chosen = [answer];
  const ok = (v: number) =>
    v >= 250 &&
    v <= 4000 &&
    chosen.every((c) => Math.abs(c - v) >= Math.max(60, Math.min(c, v) * 0.1));
  const take = (multipliers: number[], count: number) => {
    let left = count;
    for (const m of shuffle(multipliers)) {
      if (left <= 0) break;
      const v = round10(answer * m);
      if (ok(v)) {
        chosen.push(v);
        left--;
      }
    }
  };
  const belowCount = Math.floor(Math.random() * 4);
  take(BELOW, belowCount);
  take(ABOVE, 3 - belowCount);
  take([...BELOW, ...ABOVE], 4 - chosen.length);
  // それでも足りなければ一定幅でずらして埋める
  let step = 1;
  while (chosen.length < 4 && step < 100) {
    const v = round10(answer + (step % 2 === 0 ? -1 : 1) * Math.ceil(step / 2) * 150);
    if (ok(v)) chosen.push(v);
    step++;
  }
  return { options: shuffle(chosen), answer };
}

function buildQuestions(pool: QuizCompany[]): Question[] {
  return shuffle(pool)
    .slice(0, QUIZ_QUESTIONS)
    .map((company) => ({ company, ...makeOptions(company.salary) }));
}

function formatFiscalYear(fy: string): string {
  const [y, m] = fy.split("-");
  return y && m ? `${y}年${parseInt(m, 10)}月期` : "";
}

export function SalaryQuiz({ pool }: { pool: QuizCompany[] }) {
  const [phase, setPhase] = useState<"intro" | "playing" | "done">("intro");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const [revealed, setRevealed] = useState<Result | null>(null);
  const [timeLeft, setTimeLeft] = useState(QUIZ_SECONDS_PER_QUESTION * 1000);
  const [elapsedMs, setElapsedMs] = useState(0);
  const startedAt = useRef(0);
  const questionStartedAt = useRef(0);

  const start = () => {
    setQuestions(buildQuestions(pool));
    setIndex(0);
    setResults([]);
    setRevealed(null);
    setTimeLeft(QUIZ_SECONDS_PER_QUESTION * 1000);
    startedAt.current = Date.now();
    questionStartedAt.current = Date.now();
    setPhase("playing");
  };

  const answer = useCallback(
    (picked: number | null) => {
      if (revealed || phase !== "playing") return;
      const question = questions[index];
      if (!question) return;
      const result: Result = { question, picked, correct: picked === question.answer };
      setRevealed(result);
      setResults((prev) => [...prev, result]);
    },
    [revealed, phase, questions, index]
  );

  // 制限時間のカウントダウン
  useEffect(() => {
    if (phase !== "playing" || revealed) return;
    const timer = setInterval(() => {
      const left = QUIZ_SECONDS_PER_QUESTION * 1000 - (Date.now() - questionStartedAt.current);
      if (left <= 0) {
        setTimeLeft(0);
        answer(null);
      } else {
        setTimeLeft(left);
      }
    }, 100);
    return () => clearInterval(timer);
  }, [phase, revealed, answer]);

  // 答え合わせを少し見せてから次の問題へ
  useEffect(() => {
    if (!revealed) return;
    const timer = setTimeout(() => {
      if (index + 1 >= questions.length) {
        setElapsedMs(Date.now() - startedAt.current);
        setPhase("done");
      } else {
        setIndex((i) => i + 1);
        setTimeLeft(QUIZ_SECONDS_PER_QUESTION * 1000);
        questionStartedAt.current = Date.now();
      }
      setRevealed(null);
    }, REVEAL_MS);
    return () => clearTimeout(timer);
  }, [revealed, index, questions.length]);

  if (pool.length < QUIZ_QUESTIONS) {
    return <p className="text-sm text-[var(--color-text-muted)]">クイズを準備中です。</p>;
  }

  if (phase === "intro") {
    return (
      <div className="bg-white border-[1.5px] border-[var(--color-border)] rounded-2xl px-6 py-8 sm:px-10 text-center">
        <p className="text-[15px] font-bold text-[var(--color-primary)]">全{QUIZ_QUESTIONS}問・約40秒</p>
        <h2 className="text-2xl sm:text-3xl font-black text-[var(--color-text)] mt-2">
          この会社の平均年収、当てられる？
        </h2>
        <p className="text-[14.5px] text-[var(--color-text-body)] mt-4 leading-relaxed">
          有名企業の平均年収を4択で当ててください。1問{QUIZ_SECONDS_PER_QUESTION}秒です。
          <br className="hidden sm:inline" />
          数字は各社の有価証券報告書に載っている、提出会社（単体）の平均年間給与です。
        </p>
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
    const { title, comment } = quizTitle(score);
    const shareUrl = `${SITE_URL}/quiz/result/${score}`;
    const shareText = `平均年収当てクイズで${QUIZ_QUESTIONS}問中${score}問正解！称号は「${title}」でした。あなたは何問わかる？`;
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
              href={`https://x.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}&hashtags=${encodeURIComponent("平均年収クイズ")}`}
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
              別の10社で再挑戦
            </button>
          </div>
        </div>

        <div className="bg-white border-[1.5px] border-[var(--color-border)] rounded-2xl px-5 py-6 sm:px-8">
          <h2 className="text-[17px] font-black text-[var(--color-text)]">答え合わせ</h2>
          <p className="text-[13px] text-[var(--color-text-faint)] mt-1">
            会社名から、年収の推移や同業他社との比較を見られます
          </p>
          <ul className="mt-4 divide-y divide-[var(--color-border-subtle)]">
            {results.map(({ question, picked, correct }) => (
              <li key={question.company.code} className="py-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <Link
                    prefetch={false}
                    href={`/company/${question.company.code}`}
                    className="font-bold text-[var(--color-primary)] hover:underline"
                  >
                    {question.company.name}
                  </Link>
                  <p className="text-[12.5px] text-[var(--color-text-faint)]">
                    {question.company.industry}・{formatFiscalYear(question.company.fiscalYear)}
                    {!correct && (
                      <> ・あなたの回答 {picked === null ? "時間切れ" : `${picked.toLocaleString()}万円`}</>
                    )}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-black text-[var(--color-text)]">
                    {question.company.salary.toLocaleString()}万円
                  </p>
                  <p
                    className={`text-[12.5px] font-bold ${correct ? "text-[var(--color-primary)]" : "text-[var(--color-text-faint)]"}`}
                  >
                    {correct ? "正解" : "不正解"}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  const question = questions[index];
  if (!question) return null;
  const score = results.filter((r) => r.correct).length;
  const ratio = timeLeft / (QUIZ_SECONDS_PER_QUESTION * 1000);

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

      <div className="text-center mt-7">
        <p className="text-[13px] text-[var(--color-text-faint)]">{question.company.industry}</p>
        <p className="text-2xl sm:text-3xl font-black text-[var(--color-text)] mt-1 break-keep">
          {question.company.name}
        </p>
        <p className="text-[14.5px] text-[var(--color-text-body)] mt-2">の平均年収は？</p>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-6">
        {question.options.map((option) => {
          let style =
            "border-[var(--color-border-input)] bg-white text-[var(--color-text)] hover:bg-[var(--color-surface-section)]";
          if (revealed) {
            if (option === question.answer) {
              style = "border-[var(--color-primary)] bg-[var(--color-primary)] text-white";
            } else if (option === revealed.picked) {
              style = "border-[var(--color-border-input)] bg-[var(--color-surface-section)] text-[var(--color-text-faint)] line-through";
            } else {
              style = "border-[var(--color-border)] bg-white text-[var(--color-text-faint)]";
            }
          }
          return (
            <button
              key={option}
              onClick={() => answer(option)}
              disabled={!!revealed}
              className={`rounded-xl border-[1.5px] px-3 py-4 text-lg sm:text-xl font-black transition-colors ${style}`}
            >
              {option.toLocaleString()}万円
            </button>
          );
        })}
      </div>

      <p className="text-center text-sm font-bold mt-5 h-5" aria-live="polite">
        {revealed &&
          (revealed.correct ? (
            <span className="text-[var(--color-primary)]">正解！</span>
          ) : (
            <span className="text-[var(--color-text-muted)]">
              {revealed.picked === null ? "時間切れ" : "残念"}。正解は{question.company.salary.toLocaleString()}万円
            </span>
          ))}
      </p>
    </div>
  );
}
