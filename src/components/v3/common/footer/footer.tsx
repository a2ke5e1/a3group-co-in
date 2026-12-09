import Image from "next/image";
import Link from "next/link";
import ArrowOutwardIcon from "@material-symbols/svg-400/rounded/arrow_outward.svg?react";

export type FooterProps = {
  termsOfService?: string;
  privacyPolicy?: string;
};

type FooterLink = {
  label: string;
  href: string;
  external?: boolean;
};

type FooterColumn = {
  heading: string;
  links: FooterLink[];
};

const linkClassName =
  "group text-label-large text-on-surface-variant inline-flex min-h-6 items-center gap-1 rounded-md py-0.5 hover:underline";

export function Footer({
  privacyPolicy = "/privacy-policy",
  termsOfService = "/terms-of-service",
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  const columns: FooterColumn[] = [
    {
      heading: "Apps",
      links: [
        { label: "Yearly Progress", href: "/yearly-progress" },
        { label: "Eye Care", href: "/eye-care" },
        { label: "Sound Profiles", href: "/sound-profile-scheduler" },
        { label: "Our Apps", href: "/our-apps" },
      ],
    },
    {
      heading: "Explore",
      links: [
        { label: "Home", href: "/" },
        { label: "Yearly Progress Web", href: "/yearly-progress/web-app" },
        { label: "About Us", href: "/about-us" },
        { label: "Contact Us", href: "/contact-us" },
      ],
    },
    {
      heading: "Connect",
      links: [
        {
          label: "Telegram",
          href: "https://t.me/phycalc",
          external: true,
        },
        {
          label: "GitHub",
          href: "https://github.com/A3-Inc",
          external: true,
        },
        {
          label: "support@a3group.co.in",
          href: "mailto:support@a3group.co.in",
        },
        
      ],
    },
    {
      heading: "Legal",
      links: [
        { label: "Terms of Service", href: termsOfService },
        { label: "Privacy Policy", href: privacyPolicy },
      ],
    },
  ];

  return (
    <footer className="bg-surface-container-low border-outline-variant/50 w-full">
      <div className="max-w-screen-desktop mx-auto flex w-full flex-col px-4 pt-8 pb-5 sm:px-6 sm:pt-24 sm:pb-6 lg:px-8">
        <nav aria-label="Footer">
          <div className="grid grid-cols-1 gap-x-6 gap-y-6 sm:grid-cols-4 lg:gap-x-8">
            {columns.map((column) => (
              <section key={column.heading} className="flex flex-col gap-6">
                <h2 className="text-label-medium text-on-surface-variant font-medium tracking-wider uppercase">
                  {column.heading}
                </h2>
                <ul className="flex flex-col gap-0.5">
                  {column.links.map((item) => (
                    <li key={`${column.heading}-${item.label}`}>
                      {item.external ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={linkClassName}
                        >
                          <span className="group-hover:underline">
                            {item.label}
                          </span>
                          <ArrowOutwardIcon
                            aria-hidden="true"
                            className="text-on-surface-variant h-3.5 w-3.5 shrink-0"
                          />
                          <span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      ) : item.href.startsWith("mailto:") ? (
                        <a href={item.href} className={linkClassName}>
                          {item.label}
                        </a>
                      ) : (
                        <Link href={item.href} className={linkClassName}>
                          {item.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </nav>

        <div
          className="mt-12 w-full overflow-x-clip pb-[0.1em] select-none sm:mt-32"
          style={{ containerType: "inline-size" }}
          aria-hidden="true"
        >
          <p className="text-on-surface text-[length:clamp(2.75rem,17.5cqi,13.75rem)] leading-[0.9] font-bold tracking-[-0.045em] whitespace-nowrap">
            A3 Group
          </p>
        </div>
      </div>

      <div className="border-outline-variant/50 w-full">
        <div className="max-w-screen-desktop mx-auto flex w-full flex-col items-start justify-between gap-3 px-4 py-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3">
            <Image
              src="/images/a3_logo.png"
              width={64}
              height={22}
              alt="A3 Group"
              className="h-5 w-auto shrink-0"
            />
            <p className="text-label-medium text-on-surface-variant">
              © 2018 – {currentYear} A3 Group. All rights reserved.
            </p>
          </div>
          <p className="text-label-medium text-on-surface-variant">
            Apps crafted by friends to make everyday life simpler.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
