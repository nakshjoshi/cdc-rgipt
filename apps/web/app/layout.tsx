import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "./directory.css";

const dmSans = localFont({
  src: "./dm-sans.woff2",
  weight: "100 1000",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Career Development Cell | RGIPT",
  description:
    "Based in Bengaluru, the Career Development Cell supports recruitment, internships and career development across all RGIPT campuses.",
  icons: { icon: "/images/rgipt.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={dmSans.className}>{children}</body>
    </html>
  );
}
