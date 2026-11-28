// The fill-in-the-blanks emails offered after Griffin hangs up. The visitor
// flips through them with arrows and picks one; the first is shown first.
// Add, remove or reorder entries freely. `name` is shown above the letter.
//
// Every [Something] in `text` becomes a blank for the visitor to fill in,
// labelled "Something". Every [Name] is a dropdown of SENDER_NAMES instead,
// with a "Custom" choice for typing their own. The [Name] at the very end is
// who the email is from.
export type EmailTemplate = { name: string; text: string };

export const EMAIL_TEMPLATES: EmailTemplate[] = [
    {
    name: "Breakup",
    text: `Griffin!

All of your [Plural Noun] are on the front lawn. I can't believe this is the only way to contact you. You are an immature [Noun]hole. You blocked me on [Social Media Platform] and then called my boss [Name] in tears ranting about [Something you did years ago]??? What the fuck. Come grab your [Curse word describing one or many objects] and GET THE HELL OUT OF MY LIFE!!!!

Go fuck yourself,
[Name]`,
  },
  {
    name: "Haiku",
    text: `Griffin,

Our last chat was brief,

the jumbled words left my mouth,

let's restart over a drink.

[Name]`,
  },
  {
    name: "Oh Crap",
    text: `Oh crap, how do I use this damn thing... Gosh darnit!!

Sincerely embarrassed,
[Name]`,
  },
];

export const SENDER_NAMES = ["Joe", "Jim", "John", "Flarnk"];

export type Part =
  | { kind: "text"; text: string }
  | { kind: "blank"; label: string; index: number; isName: boolean }
  | { kind: "sender" };

// Splits the template into plain text and blanks. Blanks are numbered in
// order so two with the same label stay separate.
export const parseTemplate = (template: string): Part[] => {
  const parts: Part[] = [];
  let last = 0;
  let index = 0;
  const matches = [...template.matchAll(/\[([^\]]+)\]/g)];
  matches.forEach((m, i) => {
    if (m.index > last) parts.push({ kind: "text", text: template.slice(last, m.index) });
    const label = m[1].trim();
    const isName = label.toLowerCase() == "name";
    // The closing signature is the sender; a [Name] elsewhere is a blank that
    // still picks from the same names.
    const isSender = isName && i == matches.length - 1;
    parts.push(isSender ? { kind: "sender" } : { kind: "blank", label, index: index++, isName });
    last = m.index + m[0].length;
  });
  if (last < template.length) parts.push({ kind: "text", text: template.slice(last) });
  return parts;
};
