import { site } from "@/config/site";
import { tokens } from "@/design/tokens";

/**
 * The one layout every email the site sends is built on: the logo, then a card in the site's light theme,
 * then a small footer line. Plain inline-HTML tables, since email clients can't read CSS variables, web
 * fonts or SVG: colors come from the generated tokens, Inter falls back to the system sans, and the logo is
 * the PNG wordmark served from the live site (so it shows from previews and localhost too).
 *
 * The pieces below take HTML: escape anything a person typed with `esc` before passing it in.
 */

const t = tokens.themes.light;
const font = tokens.font.sans.map((f) => (f.includes(" ") ? `'${f}'` : f)).join(",");
const radius = tokens.radius.card;

/** Escapes text for HTML: names, messages, anything a person typed. */
export const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Marks what only the HTML shows: `toText` leaves it out of the plain-text part. */
const HTML_ONLY = "data-html-only";

/** A small accent label above the heading, such as "New message · Partnerships". */
export const eyebrow = (html: string) =>
  `<p style="margin:0 0 4px;font-size:13px;font-weight:600;color:${t.accent}">${html}</p>`;

export const heading = (html: string) =>
  `<p style="margin:0 0 24px;font-size:20px;font-weight:600;line-height:1.3;color:${t.ink}">${html}</p>`;

export const paragraph = (html: string) =>
  `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:${t.muted}">${html}</p>`;

/** A field's name, above its value. */
export const label = (html: string) =>
  `<p style="margin:0 0 4px;font-size:13px;font-weight:600;color:${t.subtle}">${html}</p>`;

/** A field's value, below its label. `preWrap` keeps the line breaks a person typed. */
export const value = (html: string, { preWrap = false } = {}) =>
  `<p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:${t.muted}${preWrap ? ";white-space:pre-wrap" : ""}">${html}</p>`;

export const link = (url: string, text = url) =>
  `<a href="${esc(url)}" style="color:${t.accent};word-break:break-all">${esc(text)}</a>`;

/**
 * The email's main action. Below an http(s) button the same link is written out, for clients that block
 * buttons or images; the plain-text part shows it once.
 */
export function button(text: string, url: string): string {
  const a = `<a href="${esc(url)}" style="display:inline-block;background:${t.accent};color:${t["accent-ink"]};text-decoration:none;font-size:15px;font-weight:600;padding:12px 22px;border-radius:${radius}">${esc(text)}</a>`;
  const fallback = /^https?:/.test(url)
    ? `<p ${HTML_ONLY} style="margin:0 0 16px;font-size:13px;line-height:1.5;color:${t.subtle}">If the button doesn't open, copy this link into your browser:<br>${link(url)}</p>`
    : "";
  return `<div style="margin:8px 0 24px">${a}</div>${fallback}`;
}

/**
 * A whole email. `preview` is the line inboxes show next to the subject; `footer` is the small print
 * under the card, saying why this email came.
 */
export function emailLayout({ preview, content, footer }: { preview?: string; content: string[]; footer: string }): string {
  const hidden = preview
    ? `<div ${HTML_ONLY} style="display:none;max-height:0;overflow:hidden;opacity:0">${esc(preview)}</div>`
    : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><meta name="supported-color-schemes" content="light"></head><body style="margin:0;padding:0;background:${t.surface}">
${hidden}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${t.surface};font-family:${font};color:${t.ink}">
<tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="padding:0 0 20px"><div ${HTML_ONLY}><a href="${site.url}"><img src="${site.url}/brand/qubit-il-wordmark-dark.png" width="150" height="50" alt="${esc(site.name)}" style="display:block;border:0"></a></div></td></tr>
<tr><td style="background:${t.canvas};border:1px solid ${t.line};border-radius:${radius};padding:32px">
${content.join("\n")}
</td></tr>
<tr><td style="padding:20px 4px 0;font-size:12px;line-height:1.5;color:${t.subtle}">${footer}</td></tr>
</table>
</td></tr>
</table>
</body></html>`;
}

/** An email's HTML as plain text: one paragraph per block, each link written out in full. */
export function toText(html: string): string {
  return html
    .replace(new RegExp(`<(p|div) ${HTML_ONLY}[^>]*>[\\s\\S]*?</\\1>`, "g"), "")
    .replace(/<head>[\s\S]*?<\/head>/, "")
    // Still escaped here: unescaped once, line by line, below.
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/g, (_, url: string, text: string) => {
      const words = text.replace(/<[^>]+>/g, "").trim();
      if (url.startsWith("mailto:")) return words;
      return !words || words === url ? url : `${words}: ${url}`;
    })
    .replace(/<br\s*\/?>/g, "\n")
    .replace(/<\/(p|div|td)>/g, "\n\n")
    .replace(/<[^>]+>/g, "")
    .split("\n")
    .map((line) => unescape(line).trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function unescape(s: string): string {
  return s
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");
}
