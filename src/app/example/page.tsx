import type { Metadata } from "next";
import { SampleBar } from "@/components/page/bars";
import { PortfolioPage } from "@/components/page/portfolio-page";
import { SAMPLE } from "@/lib/sample";

export const metadata: Metadata = { title: "Example portfolio — Hania Yousaf", description: "A finished example portfolio, with projects, services, experience and a contact form.", robots: { index: false } };

export default function ExamplePage() { return <PortfolioPage data={SAMPLE} bar={<SampleBar/>}/>; }
