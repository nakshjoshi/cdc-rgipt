import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const dmSans = localFont({
  src: "./dm-sans.woff2",
  weight: "100 1000",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Career Development Cell | RGIPT Bengaluru",
  description:
    "Recruit at RGIPT Bengaluru, explore our programmes, find student placement resources and contact the Career Development Cell.",
  icons: { icon: "/images/rgipt.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={dmSans.className}>{children}</body>
    </html>
  );
}
