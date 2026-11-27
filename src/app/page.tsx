export const revalidate = 120;

import type { Metadata } from "next";
import Link from "next/link";
import {
  BookOpen, Check, Heart, MessageSquare, ShoppingBag,
} from "lucide-react";
import { unstable_cache } from "next/cache";
import prisma from "@/lib/prisma";
import { createClient } from "@/lib/supabase/server";
import { getNavUser } from "@/lib/nav-user";
import { getSettings } from "@/lib/settings";
import { siteConfig } from "@/lib/config";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { NewsletterSignupForm } from "@/app/nyhetsbrev/NewsletterSignupForm";
import { Avatar } from "@/components/ui/Avatar";
import { formatRelativeDate } from "@/lib/utils";
import { TopBar } from "./_home/TopBar";

// ── Metadata ──────────────────────────────────────────────────────

export const metadata: Metadata = {
  title: "Minodling – Odla smartare från frö till skörd",
  description:
    siteConfig.shopEnabled
      ? "Sveriges odlingscommunity med AI-hjälp. Identifiera växter, diagnostisera problem, planera odlingen och handla fröer. Alltid gratis."
      : "Sveriges odlingscommunity med AI-hjälp. Identifiera växter, diagnostisera problem och planera odlingen. Alltid gratis.",
  openGraph: {
    title: "Minodling – Odla smartare från frö till skörd",
    description: siteConfig.shopEnabled
      ? "Community, AI-växtanalys, odlingskalender och butik – allt för din odling."
      : "Community, AI-växtanalys och odlingskalender – allt för din odling.",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
};

// ── Månadsnamn ────────────────────────────────────────────────────

const MONTHS_SV = [
  "januari","februari","mars","april","maj","juni",
  "juli","augusti","september","oktober","november","december",
];

// Uppgiftstyper i odlingskalendern, som chips i Bento-paletten
const TASK_CHIPS: Record<string, string> = {
  sådd:       "bg-level-easy",
  plantering: "bg-green-200",
  skörd:      "bg-level-medium",
  skötsel:    "bg-harvest-200",
};

// Svårighetsgrad som i designen: Lätt / Medel / Avancerad
const DIFFICULTY: Record<string, { label: string; className: string }> = {
  easy:   { label: "Lätt",      className: "bg-level-easy" },
  medium: { label: "Medel",     className: "bg-level-medium" },
  hard:   { label: "Avancerad", className: "bg-level-hard" },
};

// ── Cachade queries ───────────────────────────────────────────────

const getHomeData = unstable_cache(
  async (month: number) => {
    const [
      plants,
      calendarTips,
      popularPosts,
      memberImages,
      guides,
      shopProducts,
      siteCounts,
      freeShippingRow,
      heroStatsSetting,
    ] = await Promise.all([
      // Populära växter (featured + alphabet)
      prisma.plant.findMany({
        where:   { imageUrl: { not: null } },
        orderBy: { name: "asc" },
        take:    12,
        select:  { id: true, name: true, slug: true, imageUrl: true, difficultyLevel: true, category: true },
      }).catch(() => []),

      // Odlingskalender denna månad
      prisma.gardenCalendar.findMany({
        where:   { month, status: "published" },
        orderBy: { createdAt: "asc" },
        take:    5,
        select:  { id: true, title: true, category: true, taskType: true, description: true, slug: true },
      }).catch(() => []),

      // Populära inlägg
      prisma.post.findMany({
        where:   { status: "published" },
        orderBy: [{ likesCount: "desc" }, { commentsCount: "desc" }],
        take:    4,
        include: { author: { select: { username: true, fullName: true, avatarUrl: true } } },
      }).catch(() => []),

      // Member-bilder
      prisma.post.findMany({
        where:   { status: "published", imageUrl: { not: null } },
        orderBy: { createdAt: "desc" },
        take:    6,
        select:  { id: true, title: true, imageUrl: true, author: { select: { username: true, avatarUrl: true } } },
      }).catch(() => []),

      // Senaste guider
      prisma.guide.findMany({
        where:   { published: true },
        orderBy: { createdAt: "desc" },
        take:    4,
        select:  { id: true, title: true, slug: true, excerpt: true, imageUrl: true, category: true, difficultyLevel: true },
      }).catch(() => []),

      // Featured butiksprodukter (hoppas över när butiken är dold)
      siteConfig.shopEnabled
        ? prisma.shopProduct.findMany({
            where:   { isActive: true, isFeatured: true },
            orderBy: { createdAt: "desc" },
            take:    8,
            select:  { id: true, name: true, slug: true, price: true, compareAtPrice: true, imageUrl: true, shortDescription: true },
          }).catch(() => [])
        : Promise.resolve([]),

      // Statistik
      Promise.all([
        prisma.plant.count().catch(() => 0),
        prisma.profile.count().catch(() => 0),
        prisma.guide.count({ where: { published: true } }).catch(() => 0),
      ]),

      // Fri frakt-gräns
      prisma.shopSetting.findUnique({
        where:  { key: "free_shipping_threshold" },
        select: { value: true },
      }).catch(() => null),

      // Hero stats toggle
      prisma.adminSetting.findUnique({
        where:  { key: "hero_stats_visible" },
        select: { value: true },
      }).catch(() => null),
    ]);

    return {
      plants,
      calendarTips,
      popularPosts,
      memberImages,
      guides,
      shopProducts,
      plantCount:  siteCounts[0],
      userCount:   siteCounts[1],
      guideCount:  siteCounts[2],
      freeShippingThreshold: freeShippingRow?.value
        ? parseInt(freeShippingRow.value, 10)
        : 49900,
      heroStatsVisible: heroStatsSetting?.value !== "false",
    };
  },
  ["home-all"],
  { revalidate: 120, tags: ["posts", "plants", "guides", "shop"] },
);

// ── User-specifik data (ej cachad) ────────────────────────────────

async function getUserHomeData(profileId: string) {
  const [reminders, diaries] = await Promise.all([
    prisma.reminder.findMany({
      where:   { userId: profileId, isCompleted: false, dueDate: { gte: new Date() } },
      orderBy: { dueDate: "asc" },
      take:    3,
      select:  { id: true, title: true, dueDate: true, reminderType: true },
    }).catch(() => []),
    prisma.gardenDiary.findMany({
      where:   { userId: profileId, status: "growing" },
      orderBy: { updatedAt: "desc" },
      take:    3,
      include: { plant: { select: { name: true } } },
    }).catch(() => []),
  ]);
  return { reminders, diaries };
}

// ── Hjälpfunktioner ───────────────────────────────────────────────

function priceKr(öre: number) {
  return Math.round(öre / 100).toLocaleString("sv-SE") + " kr";
}

// ── Byggstenar i Bento-griden ─────────────────────────────────────

/** Rubrikrad som spänner hela griden: etikett, rubrik, ingress och länk. */
function SectionHead({
  eyebrow, title, lead, href, linkText,
}: {
  eyebrow: string; title: string; lead?: string; href?: string; linkText?: string;
}) {
  return (
    <div className="col-span-12 flex flex-col gap-3 px-2 pb-1 pt-8 sm:flex-row sm:items-end sm:justify-between sm:px-6 sm:pt-7">
      <div>
        <span className="eyebrow">{eyebrow}</span>
        <h2 className="mt-2 text-[34px] sm:text-[44px]">{title}</h2>
        {lead && <p className="mt-1.5 text-base text-gray-600">{lead}</p>}
      </div>
      {href && linkText && (
        <Link href={href} className="shrink-0 font-semibold hover:underline">
          {linkText} →
        </Link>
      )}
    </div>
  );
}

/** Vitt Bento-kort med hover som i designen. */
const tile =
  "group rounded-3xl bg-white transition-colors hover:bg-cream-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900";

// ══════════════════════════════════════════════════════════════════
//  SIDA
// ══════════════════════════════════════════════════════════════════

export default async function HomePage() {
  const currentMonth = new Date().getMonth() + 1;
  const monthName    = MONTHS_SV[currentMonth - 1];

  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();

  const [navUser, data] = await Promise.all([
    getNavUser(authUser?.id),
    getHomeData(currentMonth),
  ]);

  // navUser.id ÄR profil-id:t (från getNavUser) – ingen extra DB-fråga behövs
  const profileId = navUser?.id ?? null;
  const userHomeData = profileId ? await getUserHomeData(profileId) : null;

  const {
    plants, calendarTips, popularPosts, memberImages, guides,
    shopProducts, plantCount, userCount, guideCount, freeShippingThreshold,
    heroStatsVisible,
  } = data;

  const tools = [
    { href: "/vaxtidentifiering", label: "Identifiera växt", desc: "Ladda upp ett foto och få artbestämning på sekunder", ai: true },
    { href: "/vaxtdiagnos",       label: "Växtdiagnos",      desc: "Vad är fel på min växt? Välj symptom och få diagnos", ai: true },
    { href: "/odlingskalender",   label: "Odlingskalender",  desc: "Vad kan du göra just nu? Säsongsanpassade tips",      ai: false },
    { href: "/vaxtdatabas",       label: "Växtdatabas",      desc: `${plantCount}+ växter med odlingstips, tider och skötsel`, ai: false },
  ];

  const aiSteps = [
    { title: "Ladda upp foto",  desc: "Ta en bild på växten eller välj från galleriet" },
    { title: "AI analyserar",   desc: "Vår AI identifierar art, symptom och problem" },
    { title: "Få svar direkt",  desc: "Artnamn, åtgärdsplan och produktrekommendationer" },
  ];

  const hasCommunity = popularPosts.length > 0 || memberImages.length > 0;

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      {/* Fraktremsan hör till butiken och visas bara när den är öppen */}
      {siteConfig.shopEnabled && <TopBar freeShippingThreshold={freeShippingThreshold} />}
      <Navbar user={navUser} />

      <main className="flex-1 px-3 pb-5 sm:px-5">
        <div className="mx-auto grid max-w-7xl grid-cols-12 gap-3.5">

          {/* ══ 1. HERO ══════════════════════════════════════════════ */}
          <section className="col-span-12 flex flex-col gap-[22px] rounded-4xl bg-green-700 p-7 text-white sm:p-12 lg:col-span-7">
            <span className="self-start rounded-full bg-cream-50 px-3.5 py-[7px] text-[13px] font-semibold text-gray-900">
              Sveriges odlingscommunity
            </span>
            <h1 className="text-[48px] leading-[0.92] text-white sm:text-[64px] xl:text-[80px]">
              Odla smartare – från frö till{" "}
              <span className="text-harvest-200">skörd</span>
            </h1>
            <p className="max-w-[540px] text-lg leading-[1.55] text-green-50">
              Planera din odling med AI-hjälp, identifiera växter, diagnos­tisera problem och hitta
              inspiration i vår community.
            </p>
            <div className="flex flex-wrap gap-3">
              {navUser ? (
                <Link href="/min-odling" className="btn-tomato">Min odling</Link>
              ) : (
                <Link href="/auth/register" className="btn-tomato">Kom igång – gratis</Link>
              )}
              <Link href="/vaxtidentifiering" className="btn-outline-light">Identifiera växt</Link>
            </div>
            {heroStatsVisible && (
              <dl className="mt-auto flex flex-wrap gap-x-8 gap-y-3 border-t border-white/20 pt-5">
                {[
                  { value: plantCount, label: "växter i databasen" },
                  { value: userCount,  label: "odlare" },
                  { value: guideCount, label: "guider" },
                ].filter((s) => s.value > 0).map((s) => (
                  <div key={s.label}>
                    <dt className="sr-only">{s.label}</dt>
                    <dd className="font-display text-2xl font-extrabold tracking-tight">
                      {s.value.toLocaleString("sv-SE")}+
                      <span className="ml-2 font-sans text-sm font-medium tracking-normal text-green-100">{s.label}</span>
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </section>

          <div className="relative col-span-12 min-h-[320px] overflow-hidden rounded-4xl bg-[#cfdcc8] sm:min-h-[420px] lg:col-span-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/hero-plant-2.jpg"
              alt="Rödbetsplanta som växer i trädgården"
              className="absolute inset-0 h-full w-full object-cover"
              loading="eager"
              fetchPriority="high"
            />
            <div className="absolute bottom-[18px] left-[18px] flex items-center gap-3 rounded-[18px] bg-white px-4 py-3.5 shadow-[0_10px_30px_rgba(0,0,0,.18)]">
              <span className="flex h-[34px] w-[34px] items-center justify-center rounded-full bg-green-700 text-white">
                <Check className="h-4 w-4" strokeWidth={3} />
              </span>
              <span className="flex flex-col">
                <span className="text-base font-bold">Rödbeta · 94%</span>
                <span className="text-xs text-gray-600">AI-identifiering · Plant.id</span>
              </span>
            </div>
          </div>

          {/* ══ 2. VERKTYG ═══════════════════════════════════════════ */}
          <SectionHead eyebrow="Verktyg" title="Allt du behöver för din odling" />

          {tools.map((t) => (
            <Link
              key={t.href}
              href={t.href}
              className={`${tile} col-span-12 flex flex-col gap-2.5 p-6 sm:col-span-6 lg:col-span-3`}
            >
              {t.ai && (
                <span className="self-start rounded-full bg-harvest-200 px-2.5 py-[3px] text-xs font-bold">AI</span>
              )}
              <h3 className="text-[22px] tracking-[-0.02em]">{t.label}</h3>
              <p className="text-[15px] leading-normal text-gray-600">{t.desc}</p>
              <span className="mt-auto pt-1 text-sm font-semibold text-green-700">Öppna →</span>
            </Link>
          ))}

          {/* ══ 3. PERSONLIG ODLINGSPLAN + AI ═══════════════════════ */}
          {navUser && userHomeData ? (
            <section className="col-span-12 flex flex-col gap-5 rounded-4xl bg-gray-900 p-7 text-white sm:p-9 lg:col-span-7">
              <span className="eyebrow text-harvest-200">Min odling</span>
              <h2 className="text-[30px] leading-[1.02] text-white sm:text-[38px]">
                Hej, {navUser.displayName ?? navUser.username}!
              </h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-3xl bg-gray-800 p-5">
                  <p className="mb-3 text-sm font-semibold text-harvest-200">Kommande påminnelser</p>
                  {userHomeData.reminders.length > 0 ? (
                    <ul className="space-y-2.5">
                      {userHomeData.reminders.map((r) => (
                        <li key={r.id}>
                          <p className="text-[15px] font-medium leading-tight">{r.title}</p>
                          <p className="mt-0.5 text-xs text-gray-300">
                            {new Date(r.dueDate).toLocaleDateString("sv-SE", { day: "numeric", month: "short" })}
                          </p>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-300">Inga kommande påminnelser</p>
                  )}
                  <Link href="/paminnelser" className="mt-4 inline-block text-sm font-semibold hover:underline">
                    Hantera påminnelser →
                  </Link>
                </div>
                <div className="rounded-3xl bg-gray-800 p-5">
                  <p className="mb-3 text-sm font-semibold text-harvest-200">Dina växter</p>
                  {userHomeData.diaries.length > 0 ? (
                    <ul className="space-y-2.5">
                      {userHomeData.diaries.map((d) => (
                        <li key={d.id}>
                          <Link href={`/dagbok/${d.id}`} className="block hover:underline">
                            <span className="block text-[15px] font-medium leading-tight">{d.title}</span>
                            <span className="text-xs text-gray-300">{d.customPlantName ?? d.plant?.name ?? "Okänd växt"}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-gray-300">Inga växter tillagda än</p>
                  )}
                  <Link href="/dagbok/ny" className="mt-4 inline-block text-sm font-semibold hover:underline">
                    Lägg till växt →
                  </Link>
                </div>
              </div>
              <div className="mt-auto flex flex-wrap gap-2.5">
                <Link href="/min-odling" className="btn-tomato px-[26px] py-3.5">Till min odling</Link>
                <Link href="/min-odling/vaxtproblem" className="btn-outline-light px-[26px] py-[12.5px]">Växtproblem-logg</Link>
              </div>
            </section>
          ) : (
            <section className="col-span-12 flex flex-col gap-3.5 rounded-4xl bg-gray-900 p-7 text-white sm:p-9 lg:col-span-7">
              <span className="eyebrow text-harvest-200">Personlig odlingsplan</span>
              <h2 className="text-[30px] leading-[1.02] text-white sm:text-[38px]">
                Skapa konto och få din personliga odlingsplan
              </h2>
              <p className="text-base leading-[1.55] text-gray-200">
                Spara dina växter, sätt upp påminnelser, logga odlingsdagbok och få AI-hjälp med dina
                växtproblem. Alltid gratis.
              </p>
              <ul className="flex flex-wrap gap-2">
                {["Odlingsdagbok", "Påminnelser", "AI-diagnos", "Växthistorik"].map((f) => (
                  <li key={f} className="rounded-full bg-gray-800 px-3.5 py-2 text-sm font-medium">{f}</li>
                ))}
              </ul>
              <div className="mt-auto flex flex-wrap gap-2.5 pt-2">
                <Link href="/auth/register" className="btn-tomato px-[26px] py-3.5">Skapa gratis konto</Link>
                <Link href="/auth/login" className="btn-outline-light px-[26px] py-[12.5px]">Logga in</Link>
              </div>
            </section>
          )}

          <section className="col-span-12 flex flex-col gap-3 rounded-4xl bg-harvest-200 p-7 sm:p-8 lg:col-span-5">
            <span className="eyebrow text-harvest-800">AI-driven växtanalys</span>
            <h2 className="text-[30px] leading-[1.05] tracking-[-0.03em]">Få hjälp direkt med din växt</h2>
            <ol>
              {aiSteps.map((s, i) => (
                <li key={s.title} className="grid grid-cols-[40px_minmax(0,1fr)] gap-3 border-t-[1.5px] border-[#f2b394] py-2.5">
                  <span className="font-display text-2xl font-extrabold">{i + 1}</span>
                  <span className="flex flex-col gap-0.5">
                    <span className="text-base font-semibold">{s.title}</span>
                    <span className="text-sm leading-[1.45]">{s.desc}</span>
                  </span>
                </li>
              ))}
            </ol>
            <div className="mt-auto flex flex-wrap gap-2">
              <Link href="/vaxtidentifiering" className="btn-ink py-3 text-[15px]">Identifiera växt</Link>
              <Link href="/vaxtdiagnos" className="btn-outline-ink text-[15px]">Växtdiagnos</Link>
            </div>
          </section>

          {/* ══ 4. ODLINGSKALENDER (när det finns tips för månaden) ═══ */}
          {calendarTips.length > 0 && (
            <>
              <SectionHead
                eyebrow="Odlingskalender"
                title={`Vad gör du i ${monthName}?`}
                lead="Säsongsanpassade tips just nu"
                href="/odlingskalender"
                linkText="Hela kalendern"
              />
              {calendarTips.map((tip) => {
                const chip = TASK_CHIPS[tip.taskType?.toLowerCase() ?? ""] ?? "bg-cream-50";
                return (
                  <Link
                    key={tip.id}
                    href={tip.slug ? `/odlingskalender/${tip.slug}` : "/odlingskalender"}
                    className={`${tile} col-span-12 flex flex-col gap-2 p-5 sm:col-span-6 lg:col-span-4`}
                  >
                    {tip.taskType && (
                      <span className={`self-start rounded-full px-2.5 py-[3px] text-xs font-semibold capitalize ${chip}`}>
                        {tip.taskType}
                      </span>
                    )}
                    <h3 className="text-xl tracking-[-0.02em]">{tip.title}</h3>
                    {tip.category && <p className="text-sm text-gray-600">{tip.category}</p>}
                  </Link>
                );
              })}
            </>
          )}

          {/* ══ 5. POPULÄRA VÄXTER ═══════════════════════════════════ */}
          <SectionHead
            eyebrow="Växtdatabasen"
            title="Populära växter"
            lead={`Odlingstips, såningstider och skötselråd för ${plantCount}+ växter`}
            href="/vaxtdatabas"
            linkText="Se alla växter"
          />

          {plants.length > 0 ? (
            plants.map((p) => {
              const diff = DIFFICULTY[p.difficultyLevel ?? ""] ?? null;
              return (
                <Link
                  key={p.id}
                  href={`/vaxtdatabas/${p.slug}`}
                  className={`${tile} col-span-6 flex flex-col gap-2 rounded-[20px] p-3.5 sm:col-span-4 lg:col-span-2`}
                >
                  <div className="aspect-square overflow-hidden rounded-[14px] bg-placeholder">
                    {p.imageUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    )}
                  </div>
                  <span className="text-[15px] font-semibold">{p.name}</span>
                  {diff && (
                    <span className={`self-start rounded-full px-[9px] py-[3px] text-xs font-semibold ${diff.className}`}>
                      {diff.label}
                    </span>
                  )}
                </Link>
              );
            })
          ) : (
            <p className="col-span-12 rounded-3xl bg-white p-10 text-center text-gray-600">
              Inga växter i databasen än.
            </p>
          )}

          {/* ══ 6. BUTIK (när det finns utvalda produkter) ═══════════ */}
          {siteConfig.shopEnabled && shopProducts.length > 0 && (
            <>
              <SectionHead
                eyebrow="Butiken"
                title="Säsongens produkter"
                lead={`Fri frakt på order över ${priceKr(freeShippingThreshold ?? 49900)}`}
                href="/butik"
                linkText="Gå till butiken"
              />
              {shopProducts.slice(0, 4).map((p) => {
                const onSale = p.compareAtPrice && p.compareAtPrice > p.price;
                return (
                  <Link
                    key={p.id}
                    href={`/butik/produkt/${p.slug}`}
                    className={`${tile} col-span-6 flex flex-col gap-2.5 p-4 lg:col-span-3`}
                  >
                    <div className="relative aspect-square overflow-hidden rounded-2xl bg-placeholder">
                      {p.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.imageUrl} alt={p.name} loading="lazy" className="h-full w-full object-cover" />
                      ) : (
                        <ShoppingBag className="absolute inset-0 m-auto h-10 w-10 text-green-300" />
                      )}
                      {onSale && (
                        <span className="absolute left-2.5 top-2.5 rounded-full bg-harvest-500 px-2.5 py-[3px] text-xs font-bold">REA</span>
                      )}
                    </div>
                    <h3 className="line-clamp-2 px-1 text-lg tracking-[-0.02em]">{p.name}</h3>
                    <p className="mt-auto px-1 pb-1 text-[15px] font-semibold">
                      {priceKr(p.price)}
                      {onSale && p.compareAtPrice && (
                        <span className="ml-2 text-sm font-normal text-gray-500 line-through">{priceKr(p.compareAtPrice)}</span>
                      )}
                    </p>
                  </Link>
                );
              })}
            </>
          )}

          {/* ══ 7. GUIDER ════════════════════════════════════════════ */}
          {guides.length > 0 && (
            <>
              <SectionHead
                eyebrow="Guider & kunskap"
                title="Lär dig odla"
                lead="Steg-för-steg-guider från erfarna odlare"
                href="/guider"
                linkText="Se alla guider"
              />
              {guides.map((g) => (
                <Link
                  key={g.id}
                  href={`/guider/${g.slug}`}
                  className={`${tile} col-span-12 flex flex-col gap-2.5 p-4 sm:col-span-6 lg:col-span-3`}
                >
                  <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-placeholder">
                    {g.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={g.imageUrl}
                        alt={g.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <BookOpen className="absolute inset-0 m-auto h-10 w-10 text-green-300" aria-hidden />
                    )}
                  </div>
                  {g.category && (
                    <span className="mx-1 self-start rounded-full bg-cream-50 px-2.5 py-[3px] text-xs font-semibold">
                      {g.category}
                    </span>
                  )}
                  <h3 className="px-1 text-xl tracking-[-0.02em]">{g.title}</h3>
                  {g.excerpt && (
                    <p className="line-clamp-3 px-1 text-sm leading-normal text-gray-600">{g.excerpt}</p>
                  )}
                  <span className="mt-auto px-1 pb-1 text-sm font-semibold text-green-700">Läs guide →</span>
                </Link>
              ))}
            </>
          )}

          {/* ══ 8. COMMUNITY (visas bara när det finns innehåll) ══════ */}
          {hasCommunity && (
            <>
              <SectionHead eyebrow="Community" title="Från odlarna" href="/forum" linkText="Se forum" />
              {popularPosts.length > 0 && (
                <section className={`col-span-12 rounded-4xl bg-white p-4 sm:p-6 ${memberImages.length > 0 ? "lg:col-span-7" : ""}`}>
                  <h3 className="px-2 pb-2 text-[22px] tracking-[-0.02em]">Heta diskussioner</h3>
                  <ol>
                    {popularPosts.map((post, i) => (
                      <li key={post.id} className="border-t-[1.5px] border-cream-50 first:border-t-0">
                        <Link href={`/forum/${post.id}`} className="flex items-start gap-4 rounded-2xl p-3 transition-colors hover:bg-cream-100">
                          <span className="w-6 shrink-0 font-display text-2xl font-extrabold text-green-700">{i + 1}</span>
                          <span className="min-w-0 flex-1">
                            <span className="line-clamp-2 font-semibold">{post.title}</span>
                            <span className="mt-1 flex items-center gap-3 text-xs text-gray-600">
                              <span className="flex items-center gap-1.5">
                                <Avatar src={post.author.avatarUrl} fallback={post.author.username} size="xs" />
                                @{post.author.username}
                              </span>
                              <span className="flex items-center gap-0.5"><Heart className="h-3 w-3" /> {post.likesCount}</span>
                              <span className="flex items-center gap-0.5"><MessageSquare className="h-3 w-3" /> {post.commentsCount}</span>
                              <span>{formatRelativeDate(post.createdAt)}</span>
                            </span>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                </section>
              )}
              {memberImages.length > 0 && (
                <section className={`col-span-12 rounded-4xl bg-green-700 p-4 sm:p-6 ${popularPosts.length > 0 ? "lg:col-span-5" : ""}`}>
                  <h3 className="px-2 pb-3 text-[22px] tracking-[-0.02em] text-white">Från trädgårdarna</h3>
                  <div className="grid grid-cols-3 gap-2">
                    {memberImages.map((post) => (
                      <Link key={post.id} href={`/forum/${post.id}`} className="aspect-square overflow-hidden rounded-2xl bg-green-800">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={post.imageUrl!} alt={post.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 hover:scale-105" />
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </>
          )}

          {/* ══ 9. NYHETSBREV ════════════════════════════════════════ */}
          <section className="col-span-12 mt-3.5 flex flex-col gap-6 rounded-4xl bg-harvest-500 p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:px-11">
            <div>
              <span className="text-[13px] font-semibold uppercase tracking-[0.06em]">Gratis nyhetsbrev</span>
              <h2 className="my-2 text-[34px] sm:text-[44px]">Odlingstips direkt i din inkorg</h2>
              <p className="text-base">
                {siteConfig.shopEnabled
                  ? "Säsongsanpassade tips, nyheter från butiken och inspiration – varje vecka."
                  : "Säsongsanpassade tips, guider och inspiration – varje vecka."}
              </p>
            </div>
            <div className="flex w-full flex-none flex-col gap-2 lg:w-[420px]">
              <NewsletterSignupForm source="homepage" variant="pill" />
              <span className="pl-3.5 text-[13px]">Inga spam. Avprenumerera när du vill.</span>
            </div>
          </section>

          {/* ══ 10. OM MINODLING (SEO-text) ══════════════════════════ */}
          <section className="col-span-12 rounded-4xl bg-white p-7 sm:p-10">
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <span className="eyebrow">Om Minodling</span>
                <h2 className="mt-2 text-[30px]">Din odlingssajt</h2>
                <div className="mt-5 flex flex-wrap gap-2">
                  {[
                    { label: "Odla hemma",        href: "/guider" },
                    { label: "Grönsaker",         href: "/vaxtdatabas?kategori=grönsaker" },
                    { label: "Odlingsguide",      href: "/guider" },
                    ...(siteConfig.shopEnabled ? [{ label: "Frön", href: "/butik" }] : []),
                    { label: "Växter",            href: "/vaxtdatabas" },
                    { label: "Balkongodling",     href: "/guider?q=balkong" },
                    { label: "Odlingskalender",   href: "/odlingskalender" },
                    { label: "Växtidentifiering", href: "/vaxtidentifiering" },
                  ].map((t) => (
                    <Link key={t.label} href={t.href} className="rounded-full bg-cream-50 px-3 py-1.5 text-sm font-medium transition-colors hover:bg-level-easy">
                      {t.label}
                    </Link>
                  ))}
                </div>
              </div>
              <div className="space-y-3 text-[15px] leading-relaxed text-gray-700 lg:col-span-8">
                <p>
                  <strong>Minodling</strong> är Sveriges ledande community och verktygsplattform för alla som älskar att odla. Oavsett om du odlar grönsaker på balkongen, sköter en stor trädgård eller bara har börjat med ditt första frö hjälper vi dig att lyckas med din odling.
                </p>
                <p>
                  Med vår <strong>AI-drivna växtidentifiering</strong> kan du fotografera en okänd växt och få svar på sekunder. Vår <strong>växtdiagnos</strong> hjälper dig att hitta och åtgärda problem som gula blad, skadedjur eller rotröta – med konkreta steg-för-steg-anvisningar.
                </p>
                <p>
                  <strong>Växtdatabasen</strong> innehåller hundratals växter med såningstider, odlingsguider, skötselråd och tips om vanliga problem. Från tomat och chili till gurka, sallat och örter – allt du behöver för att odla hemma.
                </p>
                <p>
                  I vår <strong>community</strong> möts svenska odlare för att dela tips, ställa frågor och inspirera varandra. Du hittar också vår <strong>odlingskalender</strong> med säsongsanpassade uppgifter, påminnelser och en personlig odlingsdagbok.
                </p>
                {siteConfig.shopEnabled && (
                <p>
                  I <strong>butiken</strong> hittar du frön, jord, krukor och verktyg för alla typer av odling. Vi erbjuder fri frakt på beställningar över {priceKr(freeShippingThreshold ?? 49900)} och snabb leverans.
                </p>
                )}
              </div>
            </div>
          </section>

        </div>
      </main>

      <Footer />
    </div>
  );
}
