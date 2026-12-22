"use client";

import cn from "classnames";
import { useEffect, useState } from "react";
import { type TocItem } from "@/lib/toc";

type Props = {
  items: TocItem[];
};

// 画面の上から 1/3 より上に来た見出しを「現在地」とみなす（固定ヘッダー分の最低値つき）
const activeOffset = () => Math.max(120, window.innerHeight / 3);

function useActiveHeading(items: TocItem[]) {
  const [activeId, setActiveId] = useState(items[0]?.id);

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id) ?? document.getElementById(decodeURIComponent(item.id)))
      .filter((el): el is HTMLElement => el !== null);
    if (headings.length === 0) return;

    // 見出しは多くても数十個なので、スクロールごとに直接計算しても軽い
    const update = () => {
      const offset = activeOffset();
      let current = headings[0].id;
      for (const heading of headings) {
        if (heading.getBoundingClientRect().top > offset) break;
        current = heading.id;
      }
      // 最下部までスクロールしたら、短い最後の節もハイライトする
      const atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setActiveId(atBottom ? headings[headings.length - 1].id : current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  return activeId;
}

function TocList({ items, activeId, onNavigate }: Props & { activeId?: string; onNavigate?: () => void }) {
  return (
    <ol className="border-l border-slate-200 text-sm dark:border-slate-700">
      {items.map((item) => {
        const active = item.id === activeId;
        return (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              onClick={onNavigate}
              aria-current={active ? "location" : undefined}
              className={cn(
                "-ml-px block border-l-2 py-1.5 leading-snug transition-colors",
                item.level === 3 ? "pl-7" : "pl-4",
                active
                  ? "border-sky-500 font-semibold text-sky-600 dark:border-sky-400 dark:text-sky-400"
                  : "border-transparent text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100",
              )}
            >
              {item.text}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export function TableOfContents({ items }: Props) {
  const activeId = useActiveHeading(items);
  const [open, setOpen] = useState(false);

  if (items.length === 0) return null;

  return (
    <>
      {/* PC: 本文の右に追従表示 */}
      <aside className="hidden lg:block">
        <nav aria-label="目次" className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto pb-8">
          <p className="mb-3 text-sm font-bold text-slate-700 dark:text-slate-200">目次</p>
          <TocList items={items} activeId={activeId} />
        </nav>
      </aside>

      {/* スマホ・タブレット: 右下のボタンから開くシート */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="目次を開く"
          className="fixed bottom-5 right-4 z-40 inline-flex items-center gap-2 rounded-full bg-slate-800 px-4 py-3 text-sm font-semibold text-white shadow-md dark:bg-slate-700"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
          </svg>
          目次
        </button>

        {open && (
          <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="目次">
            <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
            <nav className="absolute inset-x-0 bottom-0 max-h-[70vh] overflow-y-auto rounded-t-2xl bg-white px-5 pb-8 pt-4 shadow-md dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">目次</p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="目次を閉じる"
                  className="rounded-full p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <TocList items={items} activeId={activeId} onNavigate={() => setOpen(false)} />
            </nav>
          </div>
        )}
      </div>
    </>
  );
}
