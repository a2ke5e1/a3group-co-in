import { Scaffold } from "@/components/v3/common/scaffold";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Scaffold
      termsOfService="/eye-care/terms-of-service"
      privacyPolicy="/eye-care/privacy-policy"
    >
      {children}
    </Scaffold>
  );
}
