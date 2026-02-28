import fs from "fs/promises";
import path from "path";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeHighlight from "rehype-highlight";
import { cn } from "@/lib/utils";
import { ArrowLeft, BookOpen } from "lucide-react";

export const dynamic = "force-dynamic";

const CONTENT_ROOT = path.join(process.cwd(), "public", "CN");

function filenameToSlug(filename: string): string {
  return filename.replace(/^\d+_/, "").replace(/\.md$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

async function slugToFilename(slug: string): Promise<string | null> {
  try {
    const files = await fs.readdir(CONTENT_ROOT);
    const normalizedSlug = slug.toLowerCase().replace(/[^a-z0-9]+/g, "-");
    for (const file of files) {
      if (!file.toLowerCase().endsWith(".md")) continue;
      const fileSlug = filenameToSlug(file);
      if (fileSlug === normalizedSlug) {
        return file;
      }
    }
    return null;
  } catch {
    return null;
  }
}

async function readMarkdownBySlug(slug: string): Promise<{
  content: string;
  filename: string;
} | null> {
  try {
    const filename = await slugToFilename(slug);
    if (!filename) return null;
    const filePath = path.join(CONTENT_ROOT, filename);
    const content = await fs.readFile(filePath, "utf8");
    return { content, filename };
  } catch {
    return null;
  }
}

export async function generateStaticParams() {
  try {
    const files = await fs.readdir(CONTENT_ROOT);
    const mdFiles = files.filter((f) => f.toLowerCase().endsWith(".md"));
    return mdFiles.map((file) => ({
      slug: filenameToSlug(file),
    }));
  } catch {
    return [];
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const result = await readMarkdownBySlug(slug);
    if (!result) return { title: "Computer Networks" };
    const h1 = result.content.match(/^#\s+(.+)$/m);
    const title = h1?.[1]?.trim() || "Computer Networks";
    return { title };
  } catch {
    return { title: "Computer Networks" };
  }
}

export default async function CNDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolved = await params;
  const slug = decodeURIComponent(resolved.slug);
  const result = await readMarkdownBySlug(slug);
  if (!result) return notFound();
  const { content, filename } = result;


  interface ChapterItem {
    slug: string;
    title: string;
    order: number;
  }
  async function getChapters(): Promise<ChapterItem[]> {
    try {
      const files = await fs.readdir(CONTENT_ROOT);
      const mdFiles = files.filter((f) => f.toLowerCase().endsWith(".md"));
      const items: ChapterItem[] = [];
      
      for (const file of mdFiles) {
        try {
          const filePath = path.join(CONTENT_ROOT, file);
          const fileContent = await fs.readFile(filePath, "utf8");
          const h1 = fileContent.match(/^#\s+(.+)$/m);
          const title = h1?.[1]?.trim() || file.replace(/^\d+_/, "").replace(/\.md$/, "").replace(/_/g, " ");
          const orderMatch = file.match(/^(\d+)/);
          const order = orderMatch ? parseInt(orderMatch[1], 10) : 999;
          const fileSlug = filenameToSlug(file);
          items.push({ slug: fileSlug, title, order });
        } catch {
          continue;
        }
      }
      
      items.sort((a, b) => a.order - b.order);
      return items;
    } catch {
      return [];
    }
  }
  const chapters = await getChapters();

  const currentChapterIndex = chapters.findIndex((c) => c.slug === slug);
  const prevChapter = currentChapterIndex > 0 ? chapters[currentChapterIndex - 1] : null;
  const nextChapter = currentChapterIndex < chapters.length - 1 ? chapters[currentChapterIndex + 1] : null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white dark:from-slate-900 dark:to-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="mb-6">
          <Link
            href="/onlineCode"
            className="inline-flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Coding Lab
          </Link>
        </div>

        <div className="lg:hidden mb-4">
          <div className="bg-gradient-to-b from-white to-gray-50/50 dark:from-slate-800 dark:to-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
            <details className="group">
              <summary className="cursor-pointer flex items-center justify-between text-sm font-medium text-slate-700 dark:text-slate-300">
                <span className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4" />
                  Chapters
                </span>
                <span className="text-slate-400 group-open:rotate-90 transition-transform">›</span>
              </summary>
              <nav className="mt-3 pt-3 border-t border-slate-200 dark:border-slate-700">
                <ul className="space-y-1.5">
                  {chapters.map((c) => (
                    <li key={c.slug}>
                      <Link
                        href={`/cn/${encodeURIComponent(c.slug)}`}
                        className={cn(
                          "block px-3 py-2 rounded-lg text-sm transition-colors",
                          c.slug === slug
                            ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium"
                            : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
                        )}
                      >
                        {c.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            </details>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="col-span-1 lg:col-span-9 min-w-0">
            <div className="bg-gradient-to-b from-white to-gray-50/50 dark:from-slate-800 dark:to-slate-900 rounded-xl p-6 sm:p-8 border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="prose prose-slate dark:prose-invert max-w-none">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  rehypePlugins={[
                    rehypeRaw,
                    rehypeSlug,
                    [rehypeAutolinkHeadings, { behavior: "wrap" }],
                    rehypeHighlight,
                  ]}
                  components={{
                    h1: ({ children }) => (
                      <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-4 mt-8">
                        {children}
                      </h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-8 mb-4 pb-2 border-b border-slate-200 dark:border-slate-700">
                        {children}
                      </h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="text-xl font-semibold text-slate-900 dark:text-slate-100 mt-6 mb-3">
                        {children}
                      </h3>
                    ),
                    h4: ({ children }) => (
                      <h4 className="text-lg font-semibold text-slate-900 dark:text-slate-100 mt-4 mb-2">
                        {children}
                      </h4>
                    ),
                    p: ({ children }) => (
                      <p className="text-slate-700 dark:text-slate-300 leading-7 my-4">
                        {children}
                      </p>
                    ),
                    ul: ({ children }) => (
                      <ul className="list-disc my-4 space-y-2 text-slate-700 dark:text-slate-300 ml-6 pl-2">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="list-decimal my-4 space-y-2 text-slate-700 dark:text-slate-300 ml-6 pl-2">
                        {children}
                      </ol>
                    ),
                    li: ({ children }) => (
                      <li className="my-1.5 text-slate-700 dark:text-slate-300 leading-7">
                        {children}
                      </li>
                    ),
                    strong: ({ children }) => (
                      <strong className="font-bold text-slate-900 dark:text-slate-100">
                        {children}
                      </strong>
                    ),
                    em: ({ children }) => (
                      <em className="italic text-slate-700 dark:text-slate-300">
                        {children}
                      </em>
                    ),
                    a: ({ href, children }) => (
                      <a
                        href={href}
                        className="text-blue-600 dark:text-blue-400 hover:underline"
                        target={href?.startsWith("http") ? "_blank" : undefined}
                        rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
                      >
                        {children}
                      </a>
                    ),
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-4 border-blue-500 pl-4 my-4 italic text-slate-600 dark:text-slate-400">
                        {children}
                      </blockquote>
                    ),
                    table: ({ children }) => (
                      <div className="overflow-x-auto my-6">
                        <table className="min-w-full border-collapse border border-slate-300 dark:border-slate-700 text-sm">
                          {children}
                        </table>
                      </div>
                    ),
                    thead: ({ children }) => (
                      <thead className="bg-slate-100 dark:bg-slate-800">
                        {children}
                      </thead>
                    ),
                    tbody: ({ children }) => (
                      <tbody className="bg-white dark:bg-slate-900">
                        {children}
                      </tbody>
                    ),
                    tr: ({ children }) => (
                      <tr className="border-b border-slate-300 dark:border-slate-700">
                        {children}
                      </tr>
                    ),
                    th: ({ children }) => (
                      <th className="border border-slate-300 dark:border-slate-700 px-4 py-2 text-left font-semibold text-slate-900 dark:text-slate-100">
                        {children}
                      </th>
                    ),
                    td: ({ children }) => (
                      <td className="border border-slate-300 dark:border-slate-700 px-4 py-2 text-slate-700 dark:text-slate-300">
                        {children}
                      </td>
                    ),
                    pre: ({ children }) => (
                      <pre className="bg-slate-900 dark:bg-slate-950 border border-slate-700 rounded-lg p-4 my-6 overflow-x-auto">
                        {children}
                      </pre>
                    ),
                    code: ({ children, className }) => {
                      const isInline = !className;
                      if (isInline) {
                        return (
                          <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-sm font-mono text-blue-600 dark:text-blue-400">
                            {children}
                          </code>
                        );
                      }
                      return (
                        <code className={className}>{children}</code>
                      );
                    },
                    iframe: undefined,
                    img: (props) => {
                      const rawSrc = (props.src ?? "").toString();
                      const isAbsolute = /^([a-z]+:)?\/\//i.test(rawSrc) || rawSrc.startsWith("/");
                      const normalized = rawSrc.replace(/^\.\/?/, "");
                      const finalSrc = isAbsolute
                        ? rawSrc
                        : `/CN/${normalized}`;
                      return (
                        <Image
                          src={finalSrc}
                          alt={props.alt ?? ""}
                          width={800}
                          height={600}
                          className="rounded-lg border-2 border-slate-200 dark:border-slate-700 my-6 shadow-md"
                        />
                      );
                    },
                  }}
                >
                  {content}
                </ReactMarkdown>
              </div>

              {(prevChapter || nextChapter) && (
                <div className="mt-12 pt-8 border-t border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row gap-4">
                  {prevChapter && (
                    <Link
                      href={`/cn/${encodeURIComponent(prevChapter.slug)}`}
                      className="flex-1 group"
                    >
                      <div className="bg-gradient-to-b from-white to-gray-50/50 dark:from-slate-800 dark:to-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors">
                        <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Previous</div>
                        <div className="font-medium text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {prevChapter.title}
                        </div>
                      </div>
                    </Link>
                  )}
                  {nextChapter && (
                    <Link
                      href={`/cn/${encodeURIComponent(nextChapter.slug)}`}
                      className="flex-1 group text-right sm:text-left"
                    >
                      <div className="bg-gradient-to-b from-white to-gray-50/50 dark:from-slate-800 dark:to-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 transition-colors">
                        <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Next</div>
                        <div className="font-medium text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {nextChapter.title}
                        </div>
                      </div>
                    </Link>
                  )}
                </div>
              )}
            </div>
          </div>

          <aside className="hidden lg:block lg:col-span-3">
            <div className="sticky top-24">
              <div className="bg-gradient-to-b from-white to-gray-50/50 dark:from-slate-800 dark:to-slate-900 rounded-xl p-4 border border-slate-200 dark:border-slate-700 shadow-sm">
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Chapters
                  </div>
                </div>
                <nav className="space-y-1">
                  {chapters.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/cn/${encodeURIComponent(c.slug)}`}
                      className={cn(
                        "block px-3 py-2 rounded-lg text-sm transition-all",
                        c.slug === slug
                          ? "bg-blue-500/10 text-blue-600 dark:text-blue-400 font-medium shadow-sm"
                          : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
                      )}
                    >
                      {c.title}
                    </Link>
                  ))}
                </nav>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

