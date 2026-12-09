import { Scaffold } from "@/components/v3/common/scaffold";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us | A3 Group",
  icons: "/favicon.ico",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Scaffold
      gap="sm"
      termsOfService="/terms-of-service"
      privacyPolicy="/privacy-policy"
    >
      {children}
    </Scaffold>
  );
}
