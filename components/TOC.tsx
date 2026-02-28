"use client";

import React from "react";
import Link from "next/link";
import { cn } from "@/lib/utils";

export interface TocItem {
  id: string;
  text: string;
  depth: number;
}

export default function TOC({ items }: { items: TocItem[] }) {
  const [activeId, setActiveId] = React.useState<string>("");

  React.useEffect(() => {
    const handler = () => {
      const headings = items
        .map((i) => document.getElementById(i.id))
        .filter(Boolean) as HTMLElement[];
      let current = headings[0]?.id || "";
      for (const h of headings) {
        const top = h.getBoundingClientRect().top;
        if (top <= 100) current = h.id;
        else break;
      }
      setActiveId(current);
    };
    handler();
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, [items]);

  if (items.length === 0) return null;

  return (
    <nav aria-label="Table of contents" className="text-sm">
      <ul className="space-y-1">
        {items.map((item) => (
          <li
            key={item.id}
            className={cn(
              "leading-5",
              item.depth === 2 && "pl-0",
              item.depth === 3 && "pl-3",
              item.depth === 4 && "pl-6"
            )}
          >
            <Link
              href={`#${item.id}`}
              className={cn(
                "block px-2 py-1.5 rounded-md text-xs transition-colors",
                activeId === item.id
                  ? "bg-[#5C5FFF]/10 text-[#5C5FFF] font-medium"
                  : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
              )}
            >
              {item.text}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

