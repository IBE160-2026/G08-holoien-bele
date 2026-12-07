import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Readback — The North Quay File",
  description: "A station interview investigation.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">Skip to content</a>
        <header className="utility-header"><span className="brand">Readback</span></header>
        <main id="main" tabIndex={-1}>{children}</main>
      </body>
    </html>
  );
}
