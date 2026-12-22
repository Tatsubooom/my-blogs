import Link from "next/link";
import { ThemeToggle } from "./theme-switcher";

const Header = () => {
  return (
    <nav className="fixed top-0 left-0 w-full z-50 bg-slate-800 border-b border-slate-800 dark:bg-slate-900 dark:border-slate-700">
      <div className="max-w-6xl mx-auto px-4 sm:px-5 h-14 sm:h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-white hover:opacity-80 transition-opacity">
          Top.
        </Link>

        <div className="flex items-center gap-3 sm:gap-5">
          {/* 記事ページからでもトップのプロフィールへ飛べるように "/#profile" にしている */}
          <Link href="/#profile" className="text-sm font-medium text-slate-300 hover:text-white transition-colors">
            Profile
          </Link>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
};

export default Header;
