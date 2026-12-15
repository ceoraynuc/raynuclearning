import katex from "katex";
import { cn } from "@/lib/utils";

/** Splits text on $$…$$ and $…$ and renders the math with KaTeX. Safe to use in Server and Client Components. */
function render(text: string) {
  const parts: { t: "text" | "inline" | "display"; v: string }[] = [];
  const re = /\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$/g;
  let last = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push({ t: "text", v: text.slice(last, m.index) });
    parts.push(m[1] !== undefined ? { t: "display", v: m[1] } : { t: "inline", v: m[2] });
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push({ t: "text", v: text.slice(last) });
  return parts;
}

export function MathText({ text, className, as: Tag = "span" }: { text: string; className?: string; as?: "span" | "div" | "p" }) {
  const parts = render(text ?? "");
  return (
    <Tag className={cn("whitespace-pre-line", className)}>
      {parts.map((p, i) => {
        if (p.t === "text") return <span key={i}>{p.v}</span>;
        let html = "";
        try {
          html = katex.renderToString(p.v, { displayMode: p.t === "display", throwOnError: false, output: "html" });
        } catch {
          return <code key={i}>{p.v}</code>;
        }
        return p.t === "display" ? (
          <span key={i} className="my-2 block overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />
        ) : (
          <span key={i} dangerouslySetInnerHTML={{ __html: html }} />
        );
      })}
    </Tag>
  );
}
