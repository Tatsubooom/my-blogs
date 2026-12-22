export type TocItem = {
  id: string;
  text: string;
  level: 2 | 3;
};

const ENTITIES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
};

/** 変換済み HTML から h2 / h3 を拾って目次を作る。本文中の手書きの「目次」見出しは除外する。 */
export function extractToc(html: string): TocItem[] {
  const items: TocItem[] = [];
  for (const m of html.matchAll(/<h([23])\s+id="([^"]+)"[^>]*>([\s\S]*?)<\/h\1>/g)) {
    const text = m[3]
      .replace(/<[^>]+>/g, "")
      .replace(/&(amp|lt|gt|quot|#39);/g, (e) => ENTITIES[e])
      .trim();
    if (!text || text === "目次") continue;
    items.push({ id: m[2], text, level: m[1] === "2" ? 2 : 3 });
  }
  return items;
}
