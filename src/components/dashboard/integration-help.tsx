import Link from "next/link";
import { ArrowRight } from "@/components/icons";

export function IntegrationHelp() {
  return (
    <section className="mt-8 rounded-2xl border border-line bg-wash p-6">
      <h2 className="heading text-xl">Connect your main dashboard</h2>
      <p className="mt-2 max-w-[48rem] text-muted">
        Full setup, endpoints, security rules, iframe token flow, error fixes aur
        agent-ready copy instructions Integration page par hain.
      </p>
      <Link href="/dashboard/integration" className="btn btn-ink mt-5">
        Open full integration guide
        <ArrowRight aria-hidden weight="bold" />
      </Link>
    </section>
  );
}
