"use client";

// 既存の訪問者の設定を引き継ぐため、キーは blog-starter 由来のものをそのまま使う
const STORAGE_KEY = "nextjs-blog-starter-theme";

/**
 * <head> で同期実行してテーマを先に適用する（読み込み時のちらつき防止）。
 * Tailwind 用に .dark クラス、zenn-content-css 用に data-theme を付ける。
 */
const themeScript = `(() => {
  try {
    var mode = localStorage.getItem("${STORAGE_KEY}");
    var dark = mode === "dark" || ((!mode || mode === "system") && matchMedia("(prefers-color-scheme: dark)").matches);
    var root = document.documentElement;
    root.classList.toggle("dark", dark);
    root.dataset.theme = dark ? "dark" : "light";
  } catch (e) {}
})();`;

export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: themeScript }} />;
}

function applyTheme(dark: boolean) {
  const root = document.documentElement;
  root.classList.toggle("dark", dark);
  root.dataset.theme = dark ? "dark" : "light";
}

export function ThemeToggle() {
  const handleClick = () => {
    const dark = !document.documentElement.classList.contains("dark");
    applyTheme(dark);
    try {
      localStorage.setItem(STORAGE_KEY, dark ? "dark" : "light");
    } catch {}
  };

  // アイコンの出し分けは CSS（dark: バリアント）に任せ、ハイドレーションのずれを避ける
  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label="ライト / ダークモードを切り替え"
      title="ライト / ダークモードを切り替え"
      className="inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-300 transition-colors hover:bg-slate-700 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-400"
    >
      {/* ライト時: 月（押すとダークへ） */}
      <svg className="h-5 w-5 dark:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
      {/* ダーク時: 太陽（押すとライトへ） */}
      <svg className="hidden h-5 w-5 dark:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
