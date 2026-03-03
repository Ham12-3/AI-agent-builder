import type { Metadata } from "next";
import "./globals.css";
import { TopNav } from "@/components/layout/top-nav";

export const metadata: Metadata = {
  title: "AI Agent Builder",
  description:
    "Build, configure, and deploy AI agents with a visual workflow editor",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700&family=Noto+Sans:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-display antialiased overflow-hidden h-screen flex flex-col bg-background-light text-slate-900">
        <TopNav />
        <div className="flex flex-1 overflow-hidden">{children}</div>
      </body>
    </html>
  );
}
