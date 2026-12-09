import type { Metadata } from "next";
import { Manrope } from "next/font/google";
import "m3-expressive-react/styles.css";
import { ThemeProvider } from "m3-expressive-react";
import "./globals.css";

const manrope = Manrope({
  display: "swap",
  subsets: ["latin"],
  variable: "--font-manrope",
});

export const metadata: Metadata = {
  title: "A3 Group",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={manrope.variable}>
      <ThemeProvider
        as="body"
        seedColor="#00696D"
        mode="light"
        className={manrope.className}
      >
        {children}
      </ThemeProvider>
    </html>
  );
}
