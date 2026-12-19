import { isValidElement, type ReactNode, type ComponentProps } from "react";
import Image from "next/image";
import { MDXRemote } from "next-mdx-remote/rsc";
import { bundledLanguages, codeToHtml } from "shiki";
import { CopyCodeButton } from "@/components/blog-interactions";
import { isSafeEditorDocument } from "@/lib/cms-validation";

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return extractText(node.props.children);
  return "";
}

function slugify(node: ReactNode) {
  return extractText(node).toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-");
}

async function HighlightedPre({ children }: ComponentProps<"pre">) {
  const codeChild = isValidElement<{ children?: ReactNode; className?: string }>(children) ? children : null;
  const code = extractText(codeChild?.props.children ?? children);
  const langClass = codeChild?.props.className ?? "";
  const requestedLang = langClass.match(/language-([\w-]+)/)?.[1] ?? "text";
  const language = Object.prototype.hasOwnProperty.call(bundledLanguages, requestedLang) ? requestedLang : "text";
  const html = await codeToHtml(code, { lang: language, theme: "github-dark" });
  return <div className="code-frame"><div className="code-frame-head"><span>{language}</span><CopyCodeButton code={code} /></div><div className="code-frame-body" dangerouslySetInnerHTML={{ __html: html }} /></div>;
}

export function BlogContent({ source }: { source: string }) {
  return (
    <MDXRemote source={source} components={{
      pre: HighlightedPre,
      h2: ({ children }) => <h2 id={slugify(children)}>{children}</h2>,
      h3: ({ children }) => <h3 id={slugify(children)}>{children}</h3>,
      a: ({ href, children }) => <a href={href} target={href?.startsWith("http") ? "_blank" : undefined} rel={href?.startsWith("http") ? "noreferrer" : undefined}>{children}</a>,
    }} />
  );
}

type EditorNode = {
  type: string;
  text?: string;
  attrs?: Record<string, unknown>;
  marks?: Array<{ type: string; attrs?: Record<string, unknown> }>;
  content?: EditorNode[];
};

function renderText(node: EditorNode, key: number): ReactNode {
  let content: ReactNode = node.text ?? "";
  for (const mark of [...(node.marks ?? [])].reverse()) {
    if (mark.type === "bold") content = <strong key={`${key}-bold`}>{content}</strong>;
    else if (mark.type === "italic") content = <em key={`${key}-italic`}>{content}</em>;
    else if (mark.type === "strike") content = <s key={`${key}-strike`}>{content}</s>;
    else if (mark.type === "underline") content = <u key={`${key}-underline`}>{content}</u>;
    else if (mark.type === "code") content = <code key={`${key}-code`}>{content}</code>;
    else if (mark.type === "highlight") content = <mark key={`${key}-highlight`}>{content}</mark>;
    else if (mark.type === "link") {
      const href = typeof mark.attrs?.href === "string" ? mark.attrs.href : "#";
      const external = /^https:\/\//i.test(href);
      content = <a key={`${key}-link`} href={href} target={external ? "_blank" : undefined} rel={external ? "noreferrer" : undefined}>{content}</a>;
    }
  }
  return <>{content}</>;
}

async function renderEditorNode(node: EditorNode, key: number): Promise<ReactNode> {
  if (node.type === "text") return renderText(node, key);
  const children = await Promise.all((node.content ?? []).map((child, index) => renderEditorNode(child, index)));
  switch (node.type) {
    case "doc": return <>{children}</>;
    case "paragraph": return <p key={key}>{children}</p>;
    case "heading": {
      const level = Math.min(6, Math.max(2, Number(node.attrs?.level) || 2));
      const title = extractText(children);
      const id = slugify(title);
      if (level === 2) return <h2 id={id} key={key}>{children}</h2>;
      if (level === 3) return <h3 id={id} key={key}>{children}</h3>;
      if (level === 4) return <h4 id={id} key={key}>{children}</h4>;
      if (level === 5) return <h5 id={id} key={key}>{children}</h5>;
      return <h6 id={id} key={key}>{children}</h6>;
    }
    case "bulletList": return <ul key={key}>{children}</ul>;
    case "orderedList": return <ol key={key}>{children}</ol>;
    case "listItem": return <li key={key}>{children}</li>;
    case "taskList": return <ul className="article-task-list" key={key}>{children}</ul>;
    case "taskItem": return <li className="article-task-item" key={key}><span className={`article-task-checkbox${node.attrs?.checked === true ? " checked" : ""}`} aria-hidden="true">{node.attrs?.checked === true ? "✓" : ""}</span>{children}</li>;
    case "blockquote": return <blockquote key={key}>{children}</blockquote>;
    case "horizontalRule": return <hr key={key} />;
    case "hardBreak": return <br key={key} />;
    case "table": return <div className="table-scroll" key={key}><table><tbody>{children}</tbody></table></div>;
    case "tableRow": return <tr key={key}>{children}</tr>;
    case "tableHeader": return <th key={key}>{children}</th>;
    case "tableCell": return <td key={key}>{children}</td>;
    case "image": {
      const src = String(node.attrs?.src ?? "");
      const alt = String(node.attrs?.alt ?? "");
      const caption = String(node.attrs?.title ?? "");
      return <figure className="article-image" key={key}><Image src={src} alt={alt} width={1200} height={675} sizes="(max-width: 760px) 100vw, 760px" />{caption && <figcaption>{caption}</figcaption>}</figure>;
    }
    case "codeBlock": {
      const code = (node.content ?? []).map((child) => child.text ?? "").join("");
      const requestedLang = String(node.attrs?.language ?? "text");
      const language = Object.prototype.hasOwnProperty.call(bundledLanguages, requestedLang) ? requestedLang : "text";
      const html = await codeToHtml(code, { lang: language, theme: "github-dark" });
      return <div className="code-frame" key={key}><div className="code-frame-head"><span>{language}</span><CopyCodeButton code={code} /></div><div className="code-frame-body" dangerouslySetInnerHTML={{ __html: html }} /></div>;
    }
    default: return null;
  }
}

export async function StructuredBlogContent({ content }: { content: unknown }) {
  if (!isSafeEditorDocument(content)) return <p>The article content is unavailable.</p>;
  return <>{await renderEditorNode(content as EditorNode, 0)}</>;
}
