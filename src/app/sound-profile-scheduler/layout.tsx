import { Scaffold } from "@/components/v3/common/scaffold";
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Scaffold
      termsOfService="/sound-profile-scheduler/terms-of-service"
      privacyPolicy="/sound-profile-scheduler/privacy-policy"
    >
      {children}
    </Scaffold>
  );
}
