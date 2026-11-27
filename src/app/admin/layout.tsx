import Link from "next/link";
import { Menu } from "lucide-react";
import { requireAdmin } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";
import { AdminSearch } from "@/components/admin/AdminSearch";
import { BrandMark, Wordmark } from "@/components/brand/Logo";

// Adminpanelen i Bento-formen: flytande sidomeny i bläck på kräm bakgrund,
// vita rundade kort i innehållet (via Card/card-base).
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const profile = await requireAdmin();

  return (
    <div className="min-h-screen bg-cream-50">
      {/* Sidomeny (desktop) */}
      <aside className="fixed inset-y-3 left-3 z-40 hidden w-64 flex-col overflow-hidden rounded-4xl bg-gray-900 text-white lg:flex">
        <Link href="/admin" className="flex shrink-0 items-center gap-2.5 px-6 pb-4 pt-6">
          <BrandMark className="h-9 w-9 shrink-0" />
          <span className="flex flex-col gap-1">
            <Wordmark tone="inverse" className="h-4 w-auto" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-harvest-200">Adminpanel</span>
          </span>
        </Link>

        <AdminNav tone="dark" />

        <div className="shrink-0 border-t border-gray-800 px-6 py-4">
          <Link href="/dashboard" className="text-sm font-medium text-gray-300 transition-colors hover:text-white">
            ← Tillbaka till sajten
          </Link>
        </div>
      </aside>

      {/* Huvudinnehåll */}
      <div className="flex min-h-screen flex-col lg:pl-[17.5rem]">
        <header className="sticky top-0 z-30 flex items-center gap-3 bg-cream-50/95 px-4 py-3 backdrop-blur-sm lg:px-6 lg:py-4">
          {/* Mobil: logga och meny */}
          <Link href="/admin" className="shrink-0 lg:hidden" aria-label="Adminpanelen">
            <BrandMark className="h-9 w-9" />
          </Link>

          <div className="hidden shrink-0 items-center gap-2 rounded-full bg-white px-3.5 py-2 text-sm sm:flex">
            <span className="text-gray-600">Inloggad som</span>
            <span className="font-semibold text-gray-900">@{profile.username}</span>
            <span className="rounded-full bg-harvest-200 px-2 py-0.5 text-xs font-bold text-gray-900">Admin</span>
          </div>

          <AdminSearch />

          <Link
            href="/"
            target="_blank"
            className="hidden shrink-0 rounded-full px-3 py-2 text-sm font-semibold text-gray-900 transition-colors hover:bg-white sm:block"
          >
            Öppna sajten ↗
          </Link>

          <details className="group relative lg:hidden">
            <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full bg-gray-900 text-white [&::-webkit-details-marker]:hidden">
              <Menu className="h-5 w-5" aria-hidden />
              <span className="sr-only">Meny</span>
            </summary>
            <div className="absolute right-0 top-full mt-2 flex max-h-[75vh] w-72 flex-col overflow-hidden rounded-3xl bg-gray-900 text-white shadow-card-hover">
              <AdminNav tone="dark" />
              <Link href="/" className="border-t border-gray-800 px-6 py-3 text-sm font-medium text-gray-300 hover:text-white">
                Öppna sajten ↗
              </Link>
            </div>
          </details>
        </header>

        <main className="flex-1 px-4 pb-8 pt-2 lg:px-6">{children}</main>
      </div>
    </div>
  );
}
