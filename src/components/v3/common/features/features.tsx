"use client";

import React, { type ComponentType, type SVGProps } from "react";
import AcuteIcon from "@material-symbols/svg-400/rounded/acute.svg?react";
import LabProfileIcon from "@material-symbols/svg-400/rounded/lab_profile.svg?react";
import ShareIcon from "@material-symbols/svg-400/rounded/share.svg?react";
import SyncIcon from "@material-symbols/svg-400/rounded/sync.svg?react";
import WidgetsIcon from "@material-symbols/svg-400/rounded/widgets.svg?react";
import { cn } from "@/lib/utils";

const FEATURE_ICONS: Record<string, ComponentType<SVGProps<SVGSVGElement>>> = {
  acute: AcuteIcon,
  lab_profile: LabProfileIcon,
  share: ShareIcon,
  sync: SyncIcon,
  widgets: WidgetsIcon,
};

export interface FeaturesItem {
  headline: string;
  description: string;
  icon: string;
}

export interface FeaturesProps extends React.HTMLAttributes<HTMLDivElement> {
  features: FeaturesItem[];
}

const Features = React.forwardRef<HTMLDivElement, FeaturesProps>(
  ({ features, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn("flex flex-col gap-4", props.className)}
        {...props}
      >
        <div className="flex flex-1 flex-wrap items-stretch justify-between gap-4">
          {features.map((feature, index) => {
            const FeatureIcon = FEATURE_ICONS[feature.icon] ?? WidgetsIcon;
            return (
              <div
                key={index}
                className="bg-tertiary-container text-on-tertiary-container flex min-w-[30ch] flex-1 flex-row items-center gap-3 rounded-xl p-4"
              >
                <FeatureIcon className="h-9 w-9 shrink-0" />
                <div className="flex flex-col gap-3 self-baseline">
                  <div className="text-on-tertiary-container text-label-medium font-semibold">
                    {feature.headline}
                  </div>
                  <p className="text-on-tertiary-container text-body-small">
                    {feature.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  },
);

Features.displayName = "Features";

export { Features };
