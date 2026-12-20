"use client";

import type { QuizCompany } from "@/lib/quiz-pool";
import { COMPANY_QUIZ_SECONDS_PER_QUESTION, QUIZ_NAMES, QUIZ_QUESTIONS } from "@/lib/quiz-titles";
import { QuizEngine, shuffle, type QuizQuestion } from "@/components/quiz/QuizEngine";
import { formatFiscalYear } from "@/components/quiz/format";

// はずれの3社を選ぶ。同じ業種の会社を1社まで混ぜて、業種だけで決まらないようにする。
// 年収がほぼ同じ会社が並ぶと当てようがないので、40万円以上離れた会社を選ぶ。
function pickDistractors(answer: QuizCompany, pool: QuizCompany[]): QuizCompany[] {
  const others = shuffle(pool.filter((c) => c.code !== answer.code));
  const picked: QuizCompany[] = [];
  const distinct = (c: QuizCompany) =>
    [answer, ...picked].every((p) => Math.abs(p.salary - c.salary) >= 40);
  const sameIndustry = others.find((c) => c.industry === answer.industry && distinct(c));
  if (sameIndustry) picked.push(sameIndustry);
  for (const c of others) {
    if (picked.length >= 3) break;
    if (!picked.includes(c) && c.industry !== answer.industry && distinct(c)) picked.push(c);
  }
  for (const c of others) {
    if (picked.length >= 3) break;
    if (!picked.includes(c)) picked.push(c);
  }
  return picked;
}

function buildQuestions(pool: QuizCompany[]): QuizQuestion[] {
  return shuffle(pool)
    .slice(0, QUIZ_QUESTIONS)
    .map((company) => {
      const options = shuffle([company, ...pickDistractors(company, pool)]);
      return {
        key: company.code,
        prompt: (
          <>
            <p className="text-[14.5px] text-[var(--color-text-body)]">この会社はどこ？</p>
            <dl className="grid grid-cols-3 gap-2 mt-4">
              {[
                ["平均年収", `${company.salary.toLocaleString()}万円`],
                ["平均年齢", `${company.avgAge.toFixed(1)}歳`],
                ["平均勤続", `${company.avgTenure.toFixed(1)}年`],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-[var(--color-surface-section)] px-2 py-3">
                  <dt className="text-[12px] text-[var(--color-text-faint)]">{label}</dt>
                  <dd className="text-lg sm:text-2xl font-black text-[var(--color-text)] mt-0.5">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="text-[13px] text-[var(--color-text-muted)] mt-3">ヒント：業種は「{company.industry}」</p>
          </>
        ),
        options: options.map((c) => ({ id: c.code, label: c.name })),
        answerId: company.code,
        answerLabel: company.name,
        review: {
          href: `/company/${company.code}`,
          name: company.name,
          sub: `${company.industry}・${formatFiscalYear(company.fiscalYear)}`,
          value: `${company.salary.toLocaleString()}万円・${company.avgAge.toFixed(1)}歳`,
        },
      };
    });
}

export function CompanyGuessQuiz({ pool }: { pool: QuizCompany[] }) {
  if (pool.length < QUIZ_QUESTIONS) {
    return <p className="text-sm text-[var(--color-text-muted)]">クイズを準備中です。</p>;
  }
  return (
    <QuizEngine
      kind="company"
      heading="この会社、どこでしょう？"
      durationLabel={`全${QUIZ_QUESTIONS}問・約1分`}
      secondsPerQuestion={COMPANY_QUIZ_SECONDS_PER_QUESTION}
      shareLabel={QUIZ_NAMES.company}
      optionColumns={1}
      buildQuestions={() => buildQuestions(pool)}
      lead={
        <p>
          平均年収・平均年齢・平均勤続年数だけを見て、どの会社か4択で当ててください。1問{COMPANY_QUIZ_SECONDS_PER_QUESTION}秒です。
          <br className="hidden sm:inline" />
          数字は各社の有価証券報告書に載っている、提出会社（単体）の値です。
        </p>
      }
    />
  );
}
