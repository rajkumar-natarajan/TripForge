import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });

export const metadata: Metadata = {
  title: "TripForge — Build perfect trips in minutes",
  description:
    "AI-powered trip planner. Describe your trip in plain language and get a complete, optimized itinerary with maps, budgets, and one-click calendar export. Works free, no API keys required.",
  keywords: ["trip planner", "AI itinerary", "travel", "TripForge", "vacation planner"],
  authors: [{ name: "TripForge" }],
  openGraph: {
    title: "TripForge — Build perfect trips in minutes",
    description: "AI itineraries • Live maps • Zero stress",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0d141b",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.variable} font-sans`}>
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
