"use client";

import { Button } from "m3-expressive-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function Header() {
  const pathname = usePathname();
  const whileHereRoutes = new Set([
    "/whilehere",
    "/whilehere/privacy-policy",
    "/whilehere/terms-of-service",
  ]);
  const isWhileHereRoute = whileHereRoutes.has(pathname);

  if (isWhileHereRoute) {
    return null;
  }

  return (
    <header className="bg-surface">
      <div className="max-w-screen-desktop bg-surface desktop:px-0 mx-auto flex min-h-[72px] flex-row items-center justify-between px-2 py-5">
        <Link href={"/"}>
          <Image
            src="/images/a3_logo.png"
            width={60}
            height={32}
            alt="A3 Group Logo"
          />
        </Link>
        <section className="flex h-fit flex-row">
          <Link href="/our-apps">
            <Button variant="text">Our Apps</Button>
          </Link>
          <Link href="/contact-us">
            <Button variant="text">Contact Us</Button>
          </Link>
          <Link href="/about-us">
            <Button variant="text">About Us</Button>
          </Link>
        </section>
      </div>
    </header>
  );
}
