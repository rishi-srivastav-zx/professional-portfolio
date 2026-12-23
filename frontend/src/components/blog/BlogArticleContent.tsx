import type { BlogContentBlock } from "@/types";
import { BlogCodeBlock } from "./BlogCodeBlock";

export function BlogArticleContent({
  blocks,
}: {
  blocks: BlogContentBlock[];
}) {
  return (
    <div className="blg-prose">
      {blocks.map((block, idx) => {
        switch (block.type) {
          case "heading":
            return block.level === 2 ? (
              <h2 key={idx} id={block.id}>
                {block.text}
              </h2>
            ) : (
              <h3 key={idx} id={block.id}>
                {block.text}
              </h3>
            );

          case "paragraph": {
            const isHtml = /<[a-z][\s\S]*>/i.test(block.text);
            return isHtml ? (
              <div key={idx} className="blg-rich-html">
                <div dangerouslySetInnerHTML={{ __html: block.text }} />
                {block.link ? (
                  <p>
                    <a
                      href={block.link.href}
                      target={block.link.external ? "_blank" : undefined}
                      rel={
                        block.link.external ? "noreferrer noopener" : undefined
                      }
                    >
                      {block.link.label}
                    </a>
                  </p>
                ) : null}
              </div>
            ) : (
              <p key={idx}>
                {block.text}{" "}
                {block.link ? (
                  <a
                    href={block.link.href}
                    target={block.link.external ? "_blank" : undefined}
                    rel={
                      block.link.external ? "noreferrer noopener" : undefined
                    }
                  >
                    {block.link.label}
                  </a>
                ) : null}
              </p>
            );
          }

          case "code":
            return (
              <BlogCodeBlock
                key={idx}
                language={block.language}
                filename={block.filename}
                code={block.code}
              />
            );

          case "callout":
            return (
              <aside
                key={idx}
                className={`blg-callout${
                  block.tone === "accent" ? " is-accent" : ""
                }`}
              >
                <p className="blg-callout-title">{block.title}</p>
                <p>{block.text}</p>
              </aside>
            );

          case "quote":
            return (
              <blockquote key={idx} className="blg-quote">
                “{block.text}”
                {block.attribution ? <cite>— {block.attribution}</cite> : null}
              </blockquote>
            );

          case "list":
            return block.ordered ? (
              <ol key={idx}>
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ol>
            ) : (
              <ul key={idx}>
                {block.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}
