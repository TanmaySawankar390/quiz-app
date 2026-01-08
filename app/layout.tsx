import type { Metadata } from "next";
import "./globals.css";
import { Inter } from "next/font/google";
import Link from "next/link";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Quiz App",
  description: "Simple quiz application with timer and report"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <div className="min-h-screen flex flex-col">
          <header className="border-b bg-white">
            <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
              <a href="/" className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-brand-600"></div>
                <span className="font-semibold text-lg">Quiz App</span>
              </a>
              <nav className="text-sm text-gray-600">
                <Link href="/leaderboard" className="hover:text-brand-700">Leaderboard</Link>
              </nav>
            </div>
          </header>
          <main className="flex-1">{children}</main>
          <footer className="border-t bg-white">
            <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 py-4 text-xs sm:text-sm text-gray-600 flex flex-col items-center gap-2 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-center sm:text-left">© {new Date().getFullYear()} CausalFunnel</span>
              <span className="footer-links inline-flex items-center justify-center gap-x-3 gap-y-1 sm:gap-x-3 sm:justify-end">
                <span>Developed by Tanmay Sawankar</span>
                <a href="https://github.com/TanmaySawankar390" target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:underline">GitHub</a>
                <a href="https://sawankar.com" target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:underline">Portfolio</a>
                <a href="https://www.linkedin.com/in/tanmay-sawankar-57a945223/" target="_blank" rel="noopener noreferrer" className="text-brand-700 hover:underline">LinkedIn</a>
              </span>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
