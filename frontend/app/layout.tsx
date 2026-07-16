import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Batalla Naval",
  description: "Juego de Batalla Naval",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
