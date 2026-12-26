import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Space_Grotesk } from "next/font/google";
import { DraftProvider } from "@/components/DraftProvider";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "CLOUDWISE — Every workload has an optimal cloud.",
  description:
    "Cloud cost intelligence, service-model advisor, and 24-hour elasticity simulator built by Gopal Yadav (2500320101180) for ABES Cloud Hackathon 2026.",
  authors: [{ name: "Gopal Yadav" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[#101010] text-[#F2EEE6] antialiased">
        <DraftProvider>{children}</DraftProvider>
      </body>
    </html>
  );
}
