/**
 * The look of every email: one narrow column that reads well on a phone,
 * with a plain-text copy made from the same content. Email apps ignore
 * stylesheets, so styles are inline. The colours are copies of the brand
 * tokens in src/app/globals.css: change them there and here together.
 */
const color = {
  ink: "#111110",
  inkSoft: "#45433e",
  inkMuted: "#75726b",
  line: "#e5e1d8",
  paper: "#ffffff",
  cream: "#f8f6f1",
  mustard: "#f3c33c",
};
const serif = "Georgia, 'Times New Roman', serif";
const sans = "-apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
const mono = "ui-monospace, Menlo, Consolas, monospace";

export type Email = { subject: string; html: string; text: string };

type Block =
  | string
  /** A 6-digit code, shown large. */
  | { code: string }
  /** Label and value rows, like a nutrition label. Links become tappable. */
  | { facts: [label: string, value: string | string[]][] };

export type Content = {
  subject: string;
  /** Shown after the subject in the inbox list. */
  preview: string;
  title: string;
  body: Block[];
  button?: { label: string; url: string };
  /** Small print under the button. */
  note?: string;
  contact: { email: string | null; phone: string | null };
};

const escape = (s: string) =>
  s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const oneLine = (s: string) => s.replace(/\s+/g, " ").trim();

const valueHtml = (v: string) =>
  /^https:\/\/\S+$/.test(v)
    ? `<a href="${escape(v)}" style="color:${color.ink};word-break:break-all;">${escape(v.replace(/^https:\/\//, ""))}</a>`
    : escape(v).replace(/\n/g, "<br>");

function blockHtml(block: Block) {
  if (typeof block === "string")
    return `<p style="margin:0 0 16px;font:16px/1.55 ${sans};color:${color.inkSoft};">${escape(block)}</p>`;
  if ("code" in block)
    return `<p style="margin:0 0 20px;padding:16px;background:${color.cream};border-top:3px solid ${color.ink};text-align:center;font:700 34px/1.2 ${mono};letter-spacing:.2em;color:${color.ink};">${escape(block.code)}</p>`;
  const rows = block.facts
    .map(
      ([label, value]) =>
        `<tr><td style="padding:12px 0;border-bottom:1px solid ${color.line};">
<div style="font:12px/1.4 ${mono};letter-spacing:.06em;text-transform:uppercase;color:${color.inkMuted};">${escape(label)}</div>
<div style="margin-top:4px;font:600 16px/1.5 ${sans};color:${color.ink};">${[value].flat().map(valueHtml).join("<br>")}</div>
</td></tr>`,
    )
    .join("\n");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:0 0 20px;border-top:3px solid ${color.ink};">${rows}</table>`;
}

const blockText = (block: Block) =>
  typeof block === "string"
    ? block
    : "code" in block
      ? block.code
      : block.facts
          .map(([label, value]) =>
            Array.isArray(value) && value.length > 1
              ? `${label}:\n${value.map((v) => `- ${v}`).join("\n")}`
              : `${label}: ${[value].flat().join("")}`,
          )
          .join("\n");

export function renderEmail(c: Content): Email {
  const help = [
    c.contact.email && `email ${c.contact.email}`,
    c.contact.phone && `call ${c.contact.phone}`,
  ]
    .filter(Boolean)
    .join(" or ");
  const footer = help ? `Questions? Reply to this email, or ${help}.` : "";

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light"><title>${escape(c.subject)}</title></head>
<body style="margin:0;padding:0;background:${color.cream};">
<div style="display:none;max-height:0;overflow:hidden;">${escape(c.preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${color.cream};"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:${color.paper};border:1px solid ${color.line};border-radius:6px;">
<tr><td style="padding:18px 24px;border-bottom:4px solid ${color.mustard};">
<span style="font:700 19px/1.2 ${serif};color:${color.ink};">Food Pharmer</span>
<span style="font:12px/1.2 ${mono};letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;color:${color.inkMuted};">&nbsp; Health in Schools</span>
</td></tr>
<tr><td style="padding:28px 24px 12px;">
<h1 style="margin:0 0 16px;font:500 26px/1.25 ${serif};color:${color.ink};">${escape(c.title)}</h1>
${c.body.map(blockHtml).join("\n")}
${
  c.button
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:4px 0 20px;"><tr><td style="background:${color.mustard};border-radius:6px;"><a href="${escape(c.button.url)}" style="display:inline-block;padding:14px 22px;font:600 16px/1.2 ${sans};color:${color.ink};text-decoration:none;">${escape(c.button.label)}</a></td></tr></table>`
    : ""
}
${c.note ? `<p style="margin:0 0 16px;font:14px/1.5 ${sans};color:${color.inkMuted};">${escape(c.note)}</p>` : ""}
</td></tr>
<tr><td style="padding:16px 24px 20px;border-top:1px solid ${color.line};font:14px/1.5 ${sans};color:${color.inkMuted};">${escape(footer)}</td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    c.title,
    ...c.body.map(blockText),
    c.button && `${c.button.label}: ${c.button.url}`,
    c.note,
    footer,
    "Food Pharmer, Health in Schools",
  ]
    .filter(Boolean)
    .join("\n\n");
  return { subject: oneLine(c.subject), html, text };
}
