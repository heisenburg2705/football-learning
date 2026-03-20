import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    template: "%s | FootballIQ",
    default: "FootballIQ — Learn Football, Have Fun!",
  },
  description:
    "An interactive football-themed learning platform for kids aged 6–11. Quizzes, badges, and challenges that make learning fun!",
  openGraph: {
    title: "FootballIQ — Learn Football, Have Fun!",
    description:
      "An interactive football-themed learning platform for kids aged 6–11.",
    type: "website",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.variable} antialiased bg-green-50 min-h-screen`}>
        {children}
      </body>
    </html>
  );
}
