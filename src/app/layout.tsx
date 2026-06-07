import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://SEU-DOMINIO.com.br";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),

  title: {
    default: "Exército Brasileiro Nova Era",
    template: "%s | Exército Brasileiro Nova Era",
  },

  description:
    "Portal oficial do Exército Brasileiro Nova Era. Comunicados, decretos, legislação, Código Penal Militar, documentos institucionais, jornal e veredictos.",

  keywords: [
    "Exército Brasileiro Nova Era",
    "Nova Era",
    "Exército",
    "CPM",
    "Legislação",
    "STM",
    "Portal Militar",
    "Comunicados",
    "Documentos Oficiais",
  ],

  authors: [
    {
      name: "Exército Brasileiro Nova Era",
    },
  ],

  creator: "Exército Brasileiro Nova Era",

  openGraph: {
    title: "Exército Brasileiro Nova Era",
    description: "Portal oficial do Exército Brasileiro Nova Era.",
    siteName: "Exército Brasileiro Nova Era",
    locale: "pt_BR",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Exército Brasileiro Nova Era",
    description: "Portal oficial do Exército Brasileiro Nova Era.",
  },

  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
      </body>
    </html>
  );
}