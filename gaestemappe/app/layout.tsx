import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Gästemappe",
  description: "Die digitale Gästemappe für Ferienwohnungen: WLAN, Hausregeln, Müll, Tipps und Abreise per QR-Code.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#12355b" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
