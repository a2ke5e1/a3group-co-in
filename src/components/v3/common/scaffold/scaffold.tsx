import React from "react";
import Header from "@/components/v3/common/header/header";
import { Footer } from "@/components/v3/common/footer/footer";
import { cn } from "@/lib/utils";

export type ScaffoldGap = "none" | "sm" | "md" | "lg";

export interface ScaffoldProps {
  children: React.ReactNode;
  showHeader?: boolean;
  showFooter?: boolean;
  termsOfService?: string;
  privacyPolicy?: string;
  gap?: ScaffoldGap;
  className?: string;
  mainClassName?: string;
}

const GAP_CLASSES: Record<ScaffoldGap, string> = {
  none: "gap-0",
  sm: "gap-6",
  md: "gap-8 md:gap-12",
  lg: "gap-12 md:gap-[4.5rem]",
};

/**
 * Shared page shell Server Component that enforces consistent horizontal
 * container padding, vertical spacing, section gapping, header,
 * and sticky footer across routes.
 */
export function Scaffold({
  children,
  showHeader = true,
  showFooter = true,
  termsOfService = "/terms-of-service",
  privacyPolicy = "/privacy-policy",
  gap = "lg",
  className,
  mainClassName,
}: ScaffoldProps) {
  return (
    <div
      className={cn(
        "flex min-h-dvh flex-col",
        className,
      )}
    >
      {showHeader && (
        <a
          href="#main-content"
          className="bg-primary text-on-primary text-label-large sr-only fixed top-4 left-4 z-50 rounded-full px-4 py-2 shadow-md focus:not-sr-only"
        >
          Skip to main content
        </a>
      )}

      {showHeader && <Header />}

      <main
        id="main-content"
        className={cn(
          "max-w-screen-desktop mx-auto flex w-full flex-1 flex-col px-4 pt-6 pb-16 sm:px-6 sm:pt-8 sm:pb-20 lg:px-8",
          GAP_CLASSES[gap],
          mainClassName,
        )}
      >
        {children}
      </main>

      {showFooter && (
        <Footer termsOfService={termsOfService} privacyPolicy={privacyPolicy} />
      )}
    </div>
  );
}

export default Scaffold;
