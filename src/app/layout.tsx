import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { prisma } from "@/lib/prisma";
import "./globals.css";

export const dynamic = "force-dynamic";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const sorteo = await prisma.sorteoConfig.findUnique({
    where: { id: "default" },
  });
  const title = sorteo?.title || "Sorteos PF | Sorteos y Boletos Digitales";
  const description =
    sorteo?.description ||
    "Participa por un Celular Xiaomi Redmi Note 15 o $ 500.000 COP sorteo el portal del flow 25 de Diciembre de 2026. Pago por Nequi y comprobante inmediato.";

  return {
    title,
    description,
    icons: {
      icon: "/icon.png",
      apple: "/icon.png",
    },
    openGraph: {
      title,
      description,
      type: "website",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen bg-slate-950 text-slate-100 antialiased font-sans">
        {children}
      </body>
    </html>
  );
}