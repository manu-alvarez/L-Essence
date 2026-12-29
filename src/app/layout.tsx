import type { Metadata } from "next";
import "./globals.css";

import {appBasePath,appPath} from "@/lib/app-path";

export const metadata: Metadata = {
  title: "Buscador de Perfumes | Premium",
  description: "Encuentra perfumes por EAN con datos exactos y diseño de lujo.",
  icons: {icon:appPath("/favicon.svg"),apple:appPath("/apple-touch-icon.png")},
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head><meta name="lessence-base" content={appBasePath}/><link rel="stylesheet" href={appPath("/fonts/fonts.css")}/></head>
      <body>{children}</body>
    </html>
  );
}
