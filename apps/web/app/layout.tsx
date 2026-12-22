import type { Metadata } from "next";
import Image from "next/image";
import localFont from "next/font/local";
import { Footer } from "../components/contact";
import { Header } from "../components/header";
import { links } from "../content/campus";
import { initialTheme } from "./theme";
import "./globals.css";
import "./welcome.css";
import "./directory.css";

const dmSans = localFont({
  src: "./dm-sans.woff2",
  weight: "100 1000",
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "Career Development Cell | RGIPT", template: "%s | RGIPT CDC" },
  description:
    "Based in Bengaluru, the Career Development Cell supports recruitment, internships and career development across all RGIPT campuses.",
  icons: { icon: "/images/rgipt.png" },
};

// Local subset for the institute name. Keep both languages as selectable text.
const devanagari = localFont({
  src: "./rgipt-devanagari.woff2",
  weight: "600",
  adjustFontFallback: false,
});

function Masthead() {
  return (
    <div className="masthead">
      <a className="wrap institute" href={links.institute}>
        <span lang="hi" className={devanagari.className}>
          राजीव गांधी पेट्रोलियम <span>प्रौद्योगिकी संस्थान</span>
        </span>
        <Image src="/images/rgipt.png" width={301} height={332} alt="" loading="eager" />
        <span lang="en">
          Rajiv Gandhi Institute of <span>Petroleum Technology</span>
        </span>
      </a>
    </div>
  );
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initialTheme }} />
      </head>
      <body className={dmSans.className}>
        <div id="home">
          <a href="#main" className="skip">
            Skip to content
          </a>
          <Masthead />
          <Header />
          <main id="main">{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
