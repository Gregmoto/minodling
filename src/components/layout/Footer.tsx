import Link from "next/link";
import { BrandMark, Wordmark } from "@/components/brand/Logo";
import { Instagram, Facebook } from "lucide-react";
import { siteConfig } from "@/lib/config";
import { CookieSettingsButton } from "@/components/cookies/CookieSettingsButton";
import { AdAboveFooter } from "@/components/ads/AdUnit";

const footerLinks = {
  community: [
    { label: "Forum",           href: "/forum" },
    { label: "Frågor & svar",   href: "/fragor" },
    { label: "Odlingstips",     href: "/odlingstips" },
    { label: "Min odling",      href: "/min-odling" },
    { label: "Fröbyte",         href: "/frobyte" },
  ],
  information: [
    { label: "Om Minodling",  href: "/om-oss" },
    { label: "Kontakt",       href: "/kontakt" },
    { label: "Annonsera",     href: "/annonsera" },
    { label: "Nyhetsbrev",    href: "/nyhetsbrev" },
  ],
  legal: [
    { label: "Integritetspolicy", href: "/integritetspolicy" },
    { label: "Användarvillkor",   href: "/anvandarvillkor" },
    { label: "Cookies",           href: "/cookies" },
  ],
};

export function Footer() {
  const columns = [
    { title: "Community",   links: footerLinks.community },
    { title: "Information", links: footerLinks.information },
    { title: "Legalt",      links: footerLinks.legal },
  ];

  return (
    <>
      {/* Annons ovanför footern – visas på alla sidor som använder Footer
          (admin, moderator och auth-sidor har egen layout utan Footer) */}
      <AdAboveFooter />

      <footer className="mt-auto bg-cream-50 px-3 pb-5 pt-3 sm:px-5">
        {/* Bento-block i bläck med länkkolumnerna */}
        <div className="mx-auto max-w-7xl rounded-4xl bg-gray-900 px-6 py-10 text-white sm:px-10 lg:py-12">
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">

            {/* Varumärke */}
            <div className="sm:col-span-2 lg:col-span-5">
              <Link href="/" className="mb-5 inline-flex items-center gap-2.5">
                <BrandMark className="h-10 w-10 shrink-0" />
                <Wordmark tone="inverse" className="h-5 w-auto shrink-0" />
              </Link>
              <p className="mb-6 max-w-sm text-[15px] leading-relaxed text-gray-300">
                Sveriges community för alla som älskar att odla. Dela kunskap, inspiration och
                trädgårdsglädje.
              </p>
              <div className="flex gap-2">
                <a
                  href={siteConfig.links.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-800 text-white transition-colors hover:bg-harvest-500 hover:text-gray-900"
                  aria-label="Instagram">
                  <Instagram className="h-4 w-4" />
                </a>
                <a
                  href={siteConfig.links.facebook}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-800 text-white transition-colors hover:bg-harvest-500 hover:text-gray-900"
                  aria-label="Facebook">
                  <Facebook className="h-4 w-4" />
                </a>
              </div>
            </div>

            {columns.map((col) => (
              <div key={col.title} className="lg:col-span-2">
                <h3 className="mb-4 font-sans text-[13px] font-semibold uppercase tracking-[0.06em] text-harvest-200">
                  {col.title}
                </h3>
                <ul className="space-y-3">
                  {col.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="text-[15px] text-gray-200 transition-colors hover:text-white hover:underline">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                  {col.title === "Legalt" && (
                    <li className="[&_button]:text-[15px] [&_button]:text-gray-200 [&_button:hover]:text-white">
                      <CookieSettingsButton />
                    </li>
                  )}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Textraden under blocket, som i designen */}
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-3 pt-5 text-[13px] text-gray-600 sm:flex-row sm:px-6">
          <p>
            © {new Date().getFullYear()} Minodling. Sveriges community för alla som älskar att odla.
          </p>
          <p>
            Byggt av{" "}
            <a
              href="https://vibedev.se?utm_source=minodling&utm_medium=footer&utm_campaign=client-credit"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-gray-900 hover:underline"
            >
              VibeDev
            </a>
          </p>
        </div>
      </footer>
    </>
  );
}
