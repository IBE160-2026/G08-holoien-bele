import type { Metadata } from "next";
import type { ReactNode } from "react";
import { UtilityHeader } from "./components/utility-header";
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
        <UtilityHeader />
        <main id="main" tabIndex={-1}>{children}</main>
      </body>
    </html>
  );
}
