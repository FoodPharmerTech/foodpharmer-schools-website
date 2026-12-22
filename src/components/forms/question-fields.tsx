"use client";

import { Fragment, type ReactNode } from "react";
import { EmailField } from "@/components/forms/email-field";
import {
  ChoiceGroup,
  Field,
  PhoneInput,
  TextArea,
  TextInput,
  describedBy,
} from "@/components/forms/fields";
import type { Answer, Answers, Me, Question } from "@/content/school-questions";
import { isShown, optionsOf } from "@/lib/questions";

type Props = {
  questions: Question[];
  answers: Answers;
  errors: Record<string, string | undefined>;
  onChange: (key: string, value: Answer) => void;
  /** Prefix for element ids, e.g. "rs" gives "rs-board". */
  idPrefix: string;
  me?: Me;
  keptEmails: string[];
  onKeepEmail: (key: string, email: string) => void;
};

/**
 * Draws a list of questions from a question file (see
 * src/content/school-questions.ts). Two `half` questions in a row share a line
 * on wide screens.
 */
export function QuestionFields(props: Props) {
  const shown = props.questions.filter((q) => isShown(q, props.answers));
  const rows: Question[][] = [];
  for (const q of shown) {
    const last = rows.at(-1);
    if (q.half && last?.length === 1 && last[0].half) last.push(q);
    else rows.push([q]);
  }
  return rows.map((row) =>
    row.length === 2 ? (
      <div key={row[0].key} className="grid gap-5 sm:grid-cols-2">
        {row.map((q) => (
          <QuestionField key={q.key} q={q} {...props} />
        ))}
      </div>
    ) : (
      <Fragment key={row[0].key}>
        <QuestionField q={row[0]} {...props} />
      </Fragment>
    ),
  );
}

function QuestionField({
  q,
  answers,
  errors,
  onChange,
  idPrefix,
  me,
  keptEmails,
  onKeepEmail,
}: Props & { q: Question }): ReactNode {
  const id = `${idPrefix}-${q.key}`;
  const error = errors[q.key];
  const value = answers[q.key];
  const text = typeof value === "string" ? value : "";

  switch (q.type) {
    case "isMe":
      if (!me) return null;
      return (
        <label className="flex cursor-pointer items-center gap-3 rounded-card border border-ink/20 bg-paper px-4 py-3 text-[15px] has-checked:border-ink has-checked:bg-mustard-wash">
          <input
            id={id}
            type="checkbox"
            checked={value === true}
            onChange={(e) => onChange(q.key, e.target.checked)}
            className="size-4 accent-ink"
          />
          {q.label} ({me.name})
        </label>
      );
    case "radio":
    case "checkboxes": {
      const options = optionsOf(q, answers);
      return (
        <ChoiceGroup
          name={q.key}
          legend={q.label}
          hint={q.hint}
          type={q.type === "radio" ? "radio" : "checkbox"}
          columns={q.columns ?? (options.length === 3 ? 3 : 2)}
          options={options}
          value={q.type === "radio" ? text : Array.isArray(value) ? value : []}
          onChange={(v) => onChange(q.key, v)}
          error={error}
        />
      );
    }
    case "email":
      return (
        <EmailField
          id={id}
          label={q.label}
          value={text}
          onChange={(v) => onChange(q.key, v)}
          error={error}
          kept={keptEmails}
          onKeep={(v) => onKeepEmail(q.key, v)}
        />
      );
  }

  const aria = describedBy(id, { hint: Boolean(q.hint), error });
  return (
    <Field
      id={id}
      label={q.label}
      hint={q.hint}
      optional={q.optional}
      error={error}
    >
      {q.type === "phone" ? (
        <PhoneInput
          id={id}
          value={text}
          onChange={(d) => onChange(q.key, d)}
          {...aria}
        />
      ) : q.type === "textarea" ? (
        <TextArea
          id={id}
          placeholder={q.placeholder}
          value={text}
          onChange={(e) => onChange(q.key, e.target.value)}
          {...aria}
        />
      ) : (
        <TextInput
          id={id}
          inputMode={q.type === "number" ? "numeric" : undefined}
          placeholder={q.placeholder}
          value={text}
          onChange={(e) => onChange(q.key, e.target.value)}
          {...aria}
        />
      )}
    </Field>
  );
}
