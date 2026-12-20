"use client";

import type { QuizCompany } from "@/lib/quiz-pool";
import { QUIZ_NAMES, QUIZ_QUESTIONS, QUIZ_SECONDS_PER_QUESTION } from "@/lib/quiz-titles";
import { QuizEngine, shuffle, type QuizQuestion } from "@/components/quiz/QuizEngine";
import { formatFiscalYear } from "@/components/quiz/format";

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

function buildQuestions(pool: QuizCompany[]): QuizQuestion[] {
  return shuffle(pool)
    .slice(0, QUIZ_QUESTIONS)
    .map((company) => {
      const { options, answer } = makeOptions(company.salary);
      return {
        key: company.code,
        prompt: (
          <>
            <p className="text-[13px] text-[var(--color-text-faint)]">{company.industry}</p>
            <p className="text-2xl sm:text-3xl font-black text-[var(--color-text)] mt-1 break-keep">
              {company.name}
            </p>
            <p className="text-[14.5px] text-[var(--color-text-body)] mt-2">の平均年収は？</p>
          </>
        ),
        options: options.map((v) => ({ id: String(v), label: `${v.toLocaleString()}万円` })),
        answerId: String(answer),
        answerLabel: `${company.salary.toLocaleString()}万円`,
        review: {
          href: `/company/${company.code}`,
          name: company.name,
          sub: `${company.industry}・${formatFiscalYear(company.fiscalYear)}`,
          value: `${company.salary.toLocaleString()}万円`,
        },
      };
    });
}

export function SalaryQuiz({ pool }: { pool: QuizCompany[] }) {
  if (pool.length < QUIZ_QUESTIONS) {
    return <p className="text-sm text-[var(--color-text-muted)]">クイズを準備中です。</p>;
  }
  return (
    <QuizEngine
      kind="salary"
      heading="この会社の平均年収、当てられる？"
      durationLabel={`全${QUIZ_QUESTIONS}問・約40秒`}
      secondsPerQuestion={QUIZ_SECONDS_PER_QUESTION}
      shareLabel={QUIZ_NAMES.salary}
      buildQuestions={() => buildQuestions(pool)}
      lead={
        <p>
          有名企業の平均年収を4択で当ててください。1問{QUIZ_SECONDS_PER_QUESTION}秒です。
          <br className="hidden sm:inline" />
          数字は各社の有価証券報告書に載っている、提出会社（単体）の平均年間給与です。
        </p>
      }
    />
  );
}
