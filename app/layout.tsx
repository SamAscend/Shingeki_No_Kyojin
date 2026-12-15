import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ODM Simulator — Beyond the Walls",
  description: "An original free-roam ODM training environment",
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
