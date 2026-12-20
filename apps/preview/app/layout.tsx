import "../../web/app/globals.css";
import { initialTheme } from "../../web/app/theme";
import localFont from "next/font/local";
import "./preview.css";
const font = localFont({
  src: "../../web/app/dm-sans.woff2",
  weight: "100 1000",
});
export const metadata = {
  title: "CDC · Publication preview",
  robots: { index: false, follow: false },
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: initialTheme }} />
      </head>
      <body className={font.className}>{children}</body>
    </html>
  );
}
