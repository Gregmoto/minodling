"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Users, Shield, ShieldCheck, FileText, MessageSquare,
  HelpCircle, Leaf, CalendarDays, BookOpen, Library, BookText,
  Megaphone, Star, Flag, Search, Settings, ChevronRight, Menu,
  ShoppingBag, Package, FolderOpen, Receipt, UserCheck, Tag, Mail, Images, ThumbsUp,
  Inbox, Zap, Bot,
} from "lucide-react";
import { cn } from "@/lib/utils";

const groups = [
  {
    label: null,
    items: [
      { label: "Dashboard",          href: "/admin",               icon: LayoutDashboard, exact: true },
    ],
  },
  {
    label: "Användare",
    items: [
      { label: "Användare",          href: "/admin/anvandare",     icon: Users },
      { label: "Roller",             href: "/admin/roller",        icon: Shield },
      { label: "Moderatorbehörigh.", href: "/admin/moderatorer",   icon: ShieldCheck },
    ],
  },
  {
    label: "Support",
    items: [
      { label: "Kontaktärenden",     href: "/admin/kontakt",       icon: Inbox },
    ],
  },
  {
    label: "Innehåll",
    items: [
      { label: "Inlägg",             href: "/admin/inlagg",        icon: FileText },
      { label: "Kommentarer",        href: "/admin/kommentarer",   icon: MessageSquare },
      { label: "Frågor & svar",      href: "/admin/fragor",        icon: HelpCircle },
    ],
  },
  {
    label: "Växter & odling",
    items: [
      { label: "Växtdatabas",         href: "/admin/vaxter",             icon: Leaf },
      { label: "Odlingskalender",     href: "/admin/kalender",           icon: CalendarDays },
      { label: "Identifieringar",     href: "/admin/vaxtidentifiering",  icon: Search },
      { label: "Diagnoser",           href: "/admin/vaxtdiagnos",        icon: Bot },
    ],
  },
  {
    label: "Kunskap",
    items: [
      { label: "Guider",             href: "/admin/guider",        icon: BookOpen },
      { label: "Kunskapsbank",       href: "/admin/kunskapsbank",  icon: Library },
      { label: "Odlingsordlista",    href: "/admin/ordlista",      icon: BookText },
    ],
  },
  {
    label: "Butik",
    items: [
      { label: "Översikt",       href: "/admin/butik",               icon: ShoppingBag, exact: true },
      { label: "Slides",         href: "/admin/butik/slides",         icon: Images },
      { label: "Startsida",      href: "/admin/butik/startsida",      icon: FileText },
      { label: "Meny",              href: "/admin/butik/meny",              icon: Menu },
      { label: "Produkter",         href: "/admin/butik/produkter",         icon: Package },
      { label: "Rekommendationer",  href: "/admin/butik/rekommendationer",  icon: Zap },
      { label: "Kategorier",     href: "/admin/butik/kategorier",     icon: FolderOpen },
      { label: "Ordrar",         href: "/admin/butik/ordrar",         icon: Receipt },
      { label: "Kunder",         href: "/admin/butik/kunder",         icon: UserCheck },
      { label: "Rabattkoder",    href: "/admin/butik/rabattkoder",    icon: Tag },
      { label: "Omdömen",        href: "/admin/butik/omdomen",        icon: ThumbsUp },
      { label: "Nyhetsbrev",     href: "/admin/butik/nyhetsbrev",     icon: Mail },
      { label: "Inställningar",  href: "/admin/butik/installningar",  icon: Settings },
    ],
  },
  {
    label: "System",
    items: [
      { label: "Banners",            href: "/admin/annonser",      icon: Megaphone },
      { label: "Poängsystem",        href: "/admin/poang",         icon: Star },
      { label: "Rapporter",          href: "/admin/rapporter",     icon: Flag },
      { label: "SEO",                href: "/admin/seo",                  icon: Search },
      { label: "Inställningar",      href: "/admin/installningar",        icon: Settings, exact: true },
      { label: "AI-växtanalys",      href: "/admin/installningar/ai",     icon: Bot },
    ],
  },
];

/**
 * tone="dark": menyn ligger på bläckfärgad yta (adminens sidomeny).
 * tone="light": på vit/kräm yta.
 */
export function AdminNav({ tone = "light" }: { tone?: "light" | "dark" }) {
  const pathname = usePathname();
  const dark = tone === "dark";

  return (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-3 scrollbar-thin">
      {groups.map((group, gi) => (
        <div key={gi}>
          {group.label && (
            <p className={cn(
              "mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.06em]",
              dark ? "text-harvest-200" : "text-harvest-700",
            )}>
              {group.label}
            </p>
          )}
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = "exact" in item && item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 rounded-full px-3 py-2 text-sm font-medium transition-colors",
                    active
                      ? "bg-harvest-200 text-gray-900"
                      : dark
                        ? "text-gray-200 hover:bg-gray-800 hover:text-white"
                        : "text-gray-700 hover:bg-white hover:text-gray-900"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 truncate">{item.label}</span>
                  {active && <ChevronRight className="h-3 w-3 shrink-0" />}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}
