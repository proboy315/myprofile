import type { Metadata } from "next";
import { SampleBar } from "@/components/page/bars";
import { PortfolioPage } from "@/components/page/portfolio-page";
import { SAMPLE } from "@/lib/sample";

export const metadata: Metadata = {
  title: "Example page",
  description: "What a finished portfolio page looks like.",
  robots: { index: false },
};

export default function ExamplePage() {
  return <PortfolioPage data={SAMPLE} bar={<SampleBar />} />;
}
