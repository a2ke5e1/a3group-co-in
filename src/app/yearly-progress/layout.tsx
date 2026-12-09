import { Scaffold } from "@/components/v3/common/scaffold";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Scaffold
      termsOfService="/yearly-progress/terms-of-service"
      privacyPolicy="/yearly-progress/privacy-policy"
    >
      {children}
    </Scaffold>
  );
}
