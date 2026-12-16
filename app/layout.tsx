import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Titan Chronicles — Beyond Humanity",
  description: "An original open-world human-to-Titan transformation prototype",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body>{children}</body>
    </html>
  );
}
