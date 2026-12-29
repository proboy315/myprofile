import type { Metadata } from "next";
import type { ReactNode } from "react";
import { headers } from "next/headers";
import { DashboardNav } from "@/components/dashboard/nav";
import {
  Briefcase,
  ChartLine,
  EnvelopeSimple,
  GearSix,
  Handshake,
  House,
  Medal,
  Palette,
  Question,
  ShareNetwork,
  SquaresFour,
  Toolbox,
  ListDashes,
  UserCircle,
} from "@/components/icons";
import { Toaster } from "@/components/toaster";
import type { ItemKind } from "@/lib/kinds";
import { countItems, countUnread, requireAccount } from "@/lib/queries";
import { SECTIONS } from "@/lib/sections";

export const metadata: Metadata = {
  title: { default: "Dashboard", template: "%s | Portfolio" },
  robots: { index: false },
};

const ICONS: Record<ItemKind, ReactNode> = {
  project: <SquaresFour aria-hidden />,
  service: <Handshake aria-hidden />,
  experience: <Briefcase aria-hidden />,
  skill: <Toolbox aria-hidden />,
  credential: <Medal aria-hidden />,
  faq: <Question aria-hidden />,
};

export default async function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  if ((await headers()).get("x-portfolio-embed") === "1") return children;
  const { portfolio } = await requireAccount();
  const [totals, unread] = await Promise.all([
    countItems(portfolio.id),
    countUnread(portfolio.id),
  ]);

  return (
    <div className="aura-dash min-h-svh bg-[#07041a] text-[#f4efff] lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <DashboardNav
        pageHref={`/${portfolio.handle}`}
        published={portfolio.published}
        groups={[
          [
            {
              href: "/dashboard",
              label: "My page",
              icon: <House aria-hidden />,
            },
            {
              href: "/dashboard/profile",
              label: "Profile",
              icon: <UserCircle aria-hidden />,
            },
            ...SECTIONS.map((section) => ({
              href: `/dashboard/${section.slug}`,
              label: section.label,
              icon: ICONS[section.kind],
              count: totals[section.kind],
            })),
          ],
          [
            {
              href: "/dashboard/analytics",
              label: "Analytics",
              icon: <ChartLine aria-hidden />,
            },
            {
              href: "/dashboard/messages",
              label: "Messages",
              icon: <EnvelopeSimple aria-hidden />,
              count: unread,
              alert: true,
            },
            {
              href: "/dashboard/sections",
              label: "Sections",
              icon: <ListDashes aria-hidden />,
            },
            {
              href: "/dashboard/appearance",
              label: "Appearance",
              icon: <Palette aria-hidden />,
            },
            {
              href: "/dashboard/share",
              label: "Share",
              icon: <ShareNetwork aria-hidden />,
            },
            {
              href: "/dashboard/guide",
              label: "Help",
              icon: <Question aria-hidden />,
            },
            {
              href: "/dashboard/settings",
              label: "Settings",
              icon: <GearSix aria-hidden />,
            },
          ],
        ]}
      />
      <main className="px-5 pt-8 pb-16 lg:px-12 lg:pt-12">{children}</main>
      <Toaster />
    </div>
  );
}
