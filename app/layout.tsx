import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "FocusTube | Distraction-Free Study Environment",
  description: "A premium distraction-free workspace. Paste your YouTube lecture link, enter Focus Lock, and study without recommendations, comments, or sidebars.",
  keywords: ["study room", "distraction free", "youtube focus", "pomodoro timer", "ambient sounds", "deep work", "student productivity"],
  authors: [{ name: "FocusTube team" }],
  icons: {
    icon: "/favicon.ico",
  }
};

export const viewport: Viewport = {
  themeColor: "#030712",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
  }: Readonly<{
    children: React.ReactNode;
  }>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen text-slate-200 bg-slate-950 font-sans selection:bg-violet-500/30 selection:text-violet-200`}
      >
        {/* Background Gradients */}
        <div className="fixed inset-0 -z-50 overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] rounded-full bg-violet-900/10 blur-[120px]" />
          <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full bg-indigo-900/10 blur-[120px]" />
        </div>
        {children}
      </body>
    </html>
  );
}
