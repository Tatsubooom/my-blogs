import { CMS_NAME, HOME_OG_IMAGE_URL } from "@/lib/constants";
import Header from "./_components/header";
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import cn from "classnames";
import { ThemeScript } from "./_components/theme-switcher";

import "zenn-content-css";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata = {
  title: "tatsubon's blog", // ブラウザのタブやプレビューのタイトル
  description: "いろんなものつくる", // 説明文
  openGraph: {
    title: "tatsubon's blog",
    description: "いろんなものつくる",
    url: "https://test-blog-a29a5.web.app/",
    siteName: "tatsubon's blog",
    images: [
      {
        url: "https://test-blog-a29a5.web.app/assets/blog/preview/samuneiru.png",
        width: 1200,
        height: 630,
      },
    ],
    locale: "ja_JP",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" suppressHydrationWarning>
      <head>
        <ThemeScript />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link
          rel="apple-touch-icon"
          sizes="180x180"
          href="/favicon/apple-touch-icon.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="32x32"
          href="/favicon/favicon-32x32.png"
        />
        <link
          rel="icon"
          type="image/png"
          sizes="16x16"
          href="/favicon/favicon-16x16.png"
        />
        <link rel="manifest" href="/favicon/site.webmanifest" />
        <link
          rel="mask-icon"
          href="/favicon/safari-pinned-tab.svg"
          color="#000000"
        />
        <link rel="shortcut icon" href="/favicon/favicon.ico" />
        <meta name="msapplication-TileColor" content="#000000" />
        <meta
          name="msapplication-config"
          content="/favicon/browserconfig.xml"
        />
        <meta name="theme-color" content="#000" />
        <link rel="alternate" type="application/rss+xml" href="/feed.xml" />
      </head>
      <body
        className={cn(inter.className, "bg-[#f0f7ff] text-slate-900 dark:bg-[#0d1117] dark:text-slate-200")}
      >
        <Header />
        <div className="min-h-screen pt-16 sm:pt-20">{children}</div>
      </body>
    </html>
  );
}
