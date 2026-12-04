"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import { IconButton } from "m3-expressive-react";
import ArrowBackIcon from "@material-symbols/svg-400/rounded/arrow_back.svg?react";

export const BackButton = () => {
  const router = useRouter();
  const pathname = usePathname();

  const handleBackBehavior = () => {
    if (pathname.startsWith("/yearly-progress/")) {
      router.push("/yearly-progress");
      return;
    }
    if (pathname.startsWith("/eye-care/")) {
      router.push("/eye-care");
      return;
    }
    router.push("/");
  };

  return (
    <IconButton
      variant="standard"
      aria-label="Go back"
      onClick={handleBackBehavior}
      icon={<ArrowBackIcon />}
    />
  );
};
