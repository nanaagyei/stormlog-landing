import Link from "next/link";
import type { Element, RootContent } from "hast";
import type { Components } from "react-markdown";
import { MarkdownAsync } from "react-markdown";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypePrettyCode from "rehype-pretty-code";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "@/components/blog/code-block";
import { BlogFigure } from "@/components/blog/figures";
import { resolveBlogHref } from "@/lib/blogs";

interface BlogMarkdownProps {
  content: string;
}

function getNodeText(node: RootContent | Element | undefined): string {
  if (!node) {
    return "";
  }

  if ("value" in node && typeof node.value === "string") {
    return node.value;
  }

  if ("children" in node && Array.isArray(node.children)) {
    return node.children.map((child) => getNodeText(child)).join("");
  }

  return "";
}

function getPreLanguage(node: Element | undefined) {
  const preLanguage =
    typeof node?.properties?.["data-language"] === "string"
      ? node.properties["data-language"]
      : undefined;
  const codeChild = node?.children.find(
    (child): child is Element => child.type === "element" && child.tagName === "code"
  );
  const classNames = Array.isArray(codeChild?.properties?.className)
    ? codeChild.properties.className
    : [];
  const languageClass = classNames.find(
    (className): className is string =>
      typeof className === "string" && className.startsWith("language-")
  );

  return preLanguage ?? languageClass?.replace("language-", "") ?? undefined;
}

const markdownComponents: Components = {
  h2: ({ node, ...props }) => {
    void node;
    return <h2 data-fade="" {...props} />;
  },
  a: ({ href = "", children, node, ...props }) => {
    void node;
    const resolvedHref = resolveBlogHref(href);
    const isExternal =
      resolvedHref.startsWith("http://") ||
      resolvedHref.startsWith("https://") ||
      resolvedHref.startsWith("mailto:") ||
      resolvedHref.startsWith("tel:");

    if (resolvedHref.startsWith("#") || isExternal) {
      return (
        <a
          href={resolvedHref}
          target={isExternal ? "_blank" : undefined}
          rel={isExternal ? "noreferrer noopener" : undefined}
          {...props}
        >
          {children}
        </a>
      );
    }

    return (
      <Link href={resolvedHref} {...props}>
        {children}
      </Link>
    );
  },
  pre: ({ children, node }) => {
    const hastNode = node as Element | undefined;
    const code = getNodeText(hastNode).replace(/\n$/, "");
    const language = getPreLanguage(hastNode);

    if (language === "figure") return <BlogFigure name={code.trim()} />;

    return (
      <CodeBlock code={code} language={language}>
        {children}
      </CodeBlock>
    );
  },
  table: ({ children }) => (
    <div data-fade className="scroll-thin my-8 overflow-x-auto" tabIndex={0} role="region" aria-label="Table">
      <table>{children}</table>
    </div>
  ),
};

const prettyCodeOptions = {
  keepBackground: false,
  // Muted, low-chroma palette. Replaces github-dark-default, whose keyword
  // purple reads as the neon-on-dark tell this system deliberately avoids.
  theme: "vitesse-dark",
  onVisitLine(element: Element) {
    if (element.children.length === 0) {
      element.children = [{ type: "text", value: " " }];
    }
  },
};

export async function BlogMarkdown({ content }: BlogMarkdownProps) {
  return (
    <div className="blog-prose">
      <MarkdownAsync
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[
          rehypeSlug,
          [
            rehypeAutolinkHeadings,
            {
              behavior: "append",
              properties: {
                className: ["blog-heading-anchor"],
                ariaLabel: "Link to section",
              },
              content: [{ type: "text", value: "#" }],
            },
          ],
          [rehypePrettyCode, prettyCodeOptions],
        ]}
        components={markdownComponents}
      >
        {content}
      </MarkdownAsync>
    </div>
  );
}
