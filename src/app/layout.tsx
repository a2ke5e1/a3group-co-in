import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import "m3-expressive-react/styles.css";
import { ThemeProvider } from "m3-expressive-react";
import { DevFontSwitcher } from "@/components/dev/font-switcher";
import "./globals.css";

const roboto = Roboto({
  weight: ["400", "500", "700"],
  display: "swap",
  subsets: ["latin"],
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
    <html lang="en">
      <ThemeProvider
        as="body"
        seedColor="#00696D"
        mode="light"
        className={roboto.className}
      >
        {children}
        {process.env.NODE_ENV === "development" && <DevFontSwitcher />}
      </ThemeProvider>
    </html>
  );
}
