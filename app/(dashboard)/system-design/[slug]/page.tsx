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
import matter from "gray-matter";
import { ArrowLeft, BookOpen } from "lucide-react";

export const dynamic = "force-static";
export const dynamicParams = false;

const CONTENT_ROOT = path.join(process.cwd(), "public", "system-design");

async function readMarkdownAndFolderBySlug(slug: string): Promise<{
  content: string;
  folder: string;
  video?: string | null;
  podcast?: string | null;
} | null> {
  try {
    const dirents = await fs.readdir(CONTENT_ROOT, { withFileTypes: true });
    const folders = dirents.filter((d) => d.isDirectory()).map((d) => d.name);
    for (const folder of folders) {
      try {
        const dirPath = path.join(CONTENT_ROOT, folder);
        const files = await fs.readdir(dirPath);
        const mdFile = files.find((f) => f.toLowerCase().endsWith(".md"));
        if (!mdFile) continue;
        const raw = await fs.readFile(path.join(dirPath, mdFile), "utf8");
        const parsed = matter(raw);
        const fmSlug = (parsed.data?.slug as string | undefined)?.trim();
        if (!fmSlug) continue;
        if (fmSlug === slug) {
          const video = (parsed.data?.video as string | undefined)?.trim() || null;
          const podcast = (parsed.data?.podcast as string | undefined)?.trim() || null;
          return { content: parsed.content, folder, video, podcast };
        }
      } catch {
        continue;
      }
    }
    return null;
  } catch {
    return null;
  }
}

export async function generateStaticParams() {
  try {
    const dirents = await fs.readdir(CONTENT_ROOT, { withFileTypes: true });
    const folders = dirents.filter((d) => d.isDirectory()).map((d) => d.name);
    const slugs: { slug: string }[] = [];
    for (const folder of folders) {
      try {
        const dirPath = path.join(CONTENT_ROOT, folder);
        const files = await fs.readdir(dirPath);
        const mdFile = files.find((f) => f.toLowerCase().endsWith(".md"));
        if (!mdFile) continue;
        const raw = await fs.readFile(path.join(dirPath, mdFile), "utf8");
        const parsed = matter(raw);
        const fmSlug = (parsed.data?.slug as string | undefined)?.trim();
        if (fmSlug) slugs.push({ slug: fmSlug });
      } catch {
        continue;
      }
    }
    return slugs;
  } catch {
    return [] as Array<{ slug: string }>;
  }
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  try {
    const dirents = await fs.readdir(CONTENT_ROOT, { withFileTypes: true });
    const folders = dirents.filter((d) => d.isDirectory()).map((d) => d.name);
    for (const folder of folders) {
      try {
        const dirPath = path.join(CONTENT_ROOT, folder);
        const files = await fs.readdir(dirPath);
        const mdFile = files.find((f) => f.toLowerCase().endsWith(".md"));
        if (!mdFile) continue;
        const raw = await fs.readFile(path.join(dirPath, mdFile), "utf8");
        const parsed = matter(raw);
        const fmSlug = (parsed.data?.slug as string | undefined)?.trim();
        if (fmSlug === slug) {
          const fmTitle = (parsed.data?.title as string | undefined)?.trim();
          let title = fmTitle || "System Design";
          if (!fmTitle) {
            const h1 = parsed.content.match(/^#\s+(.+)$/m) || parsed.content.match(/^##\s+(.+)$/m);
            if (h1?.[1]) title = h1[1].trim();
          }
          return { title };
        }
      } catch {
        continue;
      }
    }
  } catch {}
  return { title: "System Design" };
}

export default async function SystemDesignDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const resolved = await params;
  const slug = decodeURIComponent(resolved.slug);
  const result = await readMarkdownAndFolderBySlug(slug);
  if (!result) return notFound();
  const { content, folder, video } = result;

  function toYouTubeEmbed(url: string): string | null {
    try {
      const trimmed = url.trim();
      if (!trimmed) return null;
      let m = trimmed.match(/^https?:\/\/youtu\.be\/([\w-]{6,})/i);
      if (m) return `https://www.youtube.com/embed/${m[1]}`;
      m = trimmed.match(/[?&]v=([\w-]{6,})/i);
      if (m) return `https://www.youtube.com/embed/${m[1]}`;
      m = trimmed.match(/youtube\.com\/shorts\/([\w-]{6,})/i);
      if (m) return `https://www.youtube.com/embed/${m[1]}`;
      return null;
    } catch {
      return null;
    }
  }
  const embedUrl = video ? toYouTubeEmbed(video) : null;

  interface ChapterItem {
    slug: string;
    title: string;
  }
  async function getChapters(): Promise<ChapterItem[]> {
    try {
      const dirents = await fs.readdir(CONTENT_ROOT, { withFileTypes: true });
      const folders = dirents.filter((d) => d.isDirectory()).map((d) => d.name);
      const items: Array<ChapterItem & { order: number }> = [];
      for (const folder of folders) {
        const files = await fs.readdir(path.join(CONTENT_ROOT, folder));
        const md = files.find((f) => f.toLowerCase().endsWith(".md"));
        if (!md) continue;
        try {
          const mdContent = await fs.readFile(path.join(CONTENT_ROOT, folder, md), "utf8");
          const parsed = matter(mdContent);
          const fmSlug = (parsed.data?.slug as string | undefined)?.trim();
          if (!fmSlug) continue;
          let title = folder.replace(/[-_]+/g, " ");
          const h1 = parsed.content.match(/^#\s+(.+)$/m) || parsed.content.match(/^##\s+(.+)$/m);
          if (h1?.[1]) title = h1[1].trim();
          const folderOrderMatch = folder.match(/^(\d{1,3})/);
          const titleOrderMatch = title.match(/chapter\s*(\d{1,3})/i);
          const orderFromFolder = folderOrderMatch ? parseInt(folderOrderMatch[1], 10) : NaN;
          const orderFromTitle = titleOrderMatch ? parseInt(titleOrderMatch[1], 10) : NaN;
          const order = Number.isFinite(orderFromFolder)
            ? orderFromFolder
            : Number.isFinite(orderFromTitle)
              ? orderFromTitle
              : Number.MAX_SAFE_INTEGER;
          items.push({ slug: fmSlug, title, order });
        } catch {}
      }
      items.sort((a, b) => {
        if (a.order !== b.order) return a.order - b.order;
        return a.title.localeCompare(b.title);
      });
      return items.map(({ slug, title }) => ({ slug, title }));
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
                        href={`/system-design/${encodeURIComponent(c.slug)}`}
                        className={cn(
                          "block px-3 py-2 rounded-lg text-sm transition-colors",
                          c.slug === slug
                            ? "bg-[#5C5FFF]/10 text-[#5C5FFF] font-medium"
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
                      <div className="mb-6">
                        <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100 mb-4 mt-8">
                          {children}
                        </h1>
                        {embedUrl && (
                          <div className="my-6 -mx-2 sm:-mx-4">
                            <div
                              className="w-full rounded-lg overflow-hidden border-2 border-slate-200 dark:border-slate-700 shadow-lg"
                              style={{ aspectRatio: "16 / 9" }}
                            >
                              <iframe
                                src={embedUrl}
                                className="w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                referrerPolicy="strict-origin-when-cross-origin"
                                allowFullScreen
                              />
                            </div>
                          </div>
                        )}
                      </div>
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
                        className="text-[#5C5FFF] dark:text-[#00C2D1] hover:underline"
                        target={href?.startsWith("http") ? "_blank" : undefined}
                        rel={href?.startsWith("http") ? "noopener noreferrer" : undefined}
                      >
                        {children}
                      </a>
                    ),
                    blockquote: ({ children }) => (
                      <blockquote className="border-l-4 border-[#5C5FFF] dark:border-[#00C2D1] pl-4 my-4 italic text-slate-600 dark:text-slate-400">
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
                          <code className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-sm font-mono text-[#5C5FFF] dark:text-[#00C2D1]">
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
                        : `/system-design/${encodeURIComponent(folder)}/${normalized}`;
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
                      href={`/system-design/${encodeURIComponent(prevChapter.slug)}`}
                      className="flex-1 group"
                    >
                      <div className="bg-gradient-to-b from-white to-gray-50/50 dark:from-slate-800 dark:to-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-700 hover:border-[#5C5FFF] dark:hover:border-[#5C5FFF] transition-colors">
                        <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Previous</div>
                        <div className="font-medium text-slate-900 dark:text-slate-100 group-hover:text-[#5C5FFF] transition-colors">
                          {prevChapter.title}
                        </div>
                      </div>
                    </Link>
                  )}
                  {nextChapter && (
                    <Link
                      href={`/system-design/${encodeURIComponent(nextChapter.slug)}`}
                      className="flex-1 group text-right sm:text-left"
                    >
                      <div className="bg-gradient-to-b from-white to-gray-50/50 dark:from-slate-800 dark:to-slate-900 rounded-lg p-4 border border-slate-200 dark:border-slate-700 hover:border-[#5C5FFF] dark:hover:border-[#5C5FFF] transition-colors">
                        <div className="text-xs text-slate-500 dark:text-slate-400 mb-1">Next</div>
                        <div className="font-medium text-slate-900 dark:text-slate-100 group-hover:text-[#5C5FFF] transition-colors">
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
                  <BookOpen className="w-4 h-4 text-[#5C5FFF]" />
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Chapters
                  </div>
                </div>
                <nav className="space-y-1">
                  {chapters.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/system-design/${encodeURIComponent(c.slug)}`}
                      className={cn(
                        "block px-3 py-2 rounded-lg text-sm transition-all",
                        c.slug === slug
                          ? "bg-[#5C5FFF]/10 text-[#5C5FFF] font-medium shadow-sm"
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
