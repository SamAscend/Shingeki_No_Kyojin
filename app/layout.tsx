import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ODM Simulator",
  description: "A third-person training environment",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
