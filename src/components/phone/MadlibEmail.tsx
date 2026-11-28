"use client";

import React, { FC, FormEvent, ReactElement, useMemo, useState } from "react";
import { EMAIL_TEMPLATES, SENDER_NAMES, parseTemplate } from "./emailTemplate";

const CUSTOM = "Custom";

type NamePickerProps = {
  value: string;
  onChange: (value: string) => void;
  label: string;
};

// A dropdown of SENDER_NAMES with a "Custom" choice that opens a box for
// typing any name. `value` is the name itself, whichever way it was given.
const NamePicker: FC<NamePickerProps> = ({ value, onChange, label }): ReactElement => {
  const [custom, setCustom] = useState(() => value != "" && !SENDER_NAMES.includes(value));
  return (
    <span className="madlib-sender">
      <select
        className="madlib-blank"
        aria-label={label}
        value={custom ? CUSTOM : value}
        onChange={(e) => {
          const picked = e.target.value;
          setCustom(picked == CUSTOM);
          onChange(picked == CUSTOM ? "" : picked);
        }}
      >
        <option value="" disabled>
          Name
        </option>
        {SENDER_NAMES.map((n) => (
          <option key={n} value={n}>
            {n}
          </option>
        ))}
        <option value={CUSTOM}>{CUSTOM}</option>
      </select>
      {custom && (
        <input
          className="madlib-blank"
          placeholder={label}
          aria-label={label}
          value={value}
          maxLength={100}
          size={Math.max(value.length, label.length, 4)}
          autoFocus
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </span>
  );
};

type Props = {
  // Called from the "Back to the room" button once it's sent.
  onDone: () => void;
};

// The email with blanks for the visitor to fill in, Mad Libs style. Sending
// saves it on the site for the admin page.
const MadlibEmail: FC<Props> = ({ onDone }): ReactElement => {
  const parsed = useMemo(() => EMAIL_TEMPLATES.map((t) => parseTemplate(t.text)), []);
  const [choice, setChoice] = useState(0);
  // What's typed into each draft, kept separately so flipping back to one
  // finds it as it was left.
  const [allValues, setAllValues] = useState<string[][]>(() =>
    parsed.map((parts) => parts.filter((p) => p.kind == "blank").map(() => ""))
  );
  const parts = parsed[choice];
  const blanks = parts.filter((p) => p.kind == "blank");
  const values = allValues[choice];
  const setValue = (index: number, value: string) =>
    setAllValues((all) =>
      all.map((vs, t) => (t == choice ? vs.map((v, j) => (j == index ? value : v)) : vs))
    );
  const flip = (step: number) =>
    setChoice((c) => (c + step + EMAIL_TEMPLATES.length) % EMAIL_TEMPLATES.length);
  const [sender, setSender] = useState("");
  // Bots fill in every box, including this hidden one.
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"editing" | "sending" | "sent" | "error">("editing");
  const [error, setError] = useState("");

  const from = sender.trim();
  const complete = values.every((v) => v.trim()) && !!from;

  const finishedText = () =>
    parts
      .map((p) =>
        p.kind == "text" ? p.text : p.kind == "blank" ? values[p.index].trim() : from
      )
      .join("");

  const send = async (e: FormEvent) => {
    e.preventDefault();
    if (!complete || status == "sending") return;
    setStatus("sending");
    try {
      const res = await fetch("/api/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          text: finishedText(),
          fields: blanks.map((b, i) => ({
            label: b.kind == "blank" ? b.label : "",
            value: values[i].trim(),
          })),
          website,
        }),
      });
      if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error);
      setStatus("sent");
    } catch (err) {
      setError((err as Error).message || "");
      setStatus("error");
    }
  };

  if (status == "sent") {
    return (
      <div className="madlib-email madlib-sent">
        <h2>Sent!</h2>
        <p>In case of emergency, Griffin can also be reached through extreme focus.</p>
        <button type="button" className="madlib-primary" onClick={onDone}>
          Back to the room
        </button>
      </div>
    );
  }

  return (
    <form className="madlib-email" onSubmit={send}>
      <h2>The special email form</h2>
      <p className="madlib-hint">
        {EMAIL_TEMPLATES.length > 1 ? "Pick a draft and fill in the blanks." : "Fill in the blanks."}
      </p>

      {EMAIL_TEMPLATES.length > 1 && (
        <div className="madlib-picker">
          <button type="button" aria-label="Previous draft" onClick={() => flip(-1)}>
            ‹
          </button>
          <span aria-live="polite">
            {EMAIL_TEMPLATES[choice].name}
            <span className="madlib-picker-count">
              {choice + 1} / {EMAIL_TEMPLATES.length}
            </span>
          </span>
          <button type="button" aria-label="Next draft" onClick={() => flip(1)}>
            ›
          </button>
        </div>
      )}

      <div className="madlib-letter">
        {parts.map((p, i) => {
          // Keyed by draft too, so flipping remounts the name pickers with
          // that draft's values.
          const key = `${choice}-${i}`;
          if (p.kind == "text") return <span key={key}>{p.text}</span>;
          if (p.kind == "sender")
            return <NamePicker key={key} value={sender} onChange={setSender} label="Your name" />;
          const value = values[p.index];
          if (p.isName)
            return (
              <NamePicker
                key={key}
                value={value}
                onChange={(v) => setValue(p.index, v)}
                label={p.label}
              />
            );
          return (
            <input
              key={key}
              className="madlib-blank"
              placeholder={p.label}
              aria-label={p.label}
              value={value}
              maxLength={200}
              // Grow with what's typed, never narrower than the label.
              size={Math.max(p.label.length, value.length, 4)}
              onChange={(e) => setValue(p.index, e.target.value)}
            />
          );
        })}
      </div>

      <input
        className="madlib-trap"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
      />

      {status == "error" && (
        <p className="madlib-error">{error || "Couldn't send it. Try again in a moment."}</p>
      )}

      <div className="madlib-actions">
        <button type="submit" className="madlib-primary" disabled={!complete || status == "sending"}>
          {status == "sending" ? "Sending…" : "Send"}
        </button>
      </div>
    </form>
  );
};

export default MadlibEmail;
