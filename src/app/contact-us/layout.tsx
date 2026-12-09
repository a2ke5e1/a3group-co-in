import { Scaffold } from "@/components/v3/common/scaffold";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us | A3 Group",
  icons: "/favicon.ico",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Scaffold
      gap="md"
      termsOfService="/terms-of-service"
      privacyPolicy="/privacy-policy"
    >
      {children}
    </Scaffold>
  );
}
