import fs from "fs/promises";
import path from "path";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

const CONTENT_ROOT = path.join(process.cwd(), "public", "CN");

function filenameToSlug(filename: string): string {
  return filename.replace(/^\d+_/, "").replace(/\.md$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export default async function CNIndexRedirect() {
  const files = await fs.readdir(CONTENT_ROOT);
  const mdFiles = files.filter((f) => f.toLowerCase().endsWith(".md"));
  
  if (mdFiles.length === 0) {
    redirect("/onlineCode");
  }

  mdFiles.sort((a, b) => {
    const numA = parseInt(a.match(/^(\d+)/)?.[1] || "999", 10);
    const numB = parseInt(b.match(/^(\d+)/)?.[1] || "999", 10);
    return numA - numB;
  });

  const firstFile = mdFiles[0];
  const slug = filenameToSlug(firstFile);
  
  if (!slug) {
    redirect("/onlineCode");
  }
  
  redirect(`/cn/${encodeURIComponent(slug)}`);
}
