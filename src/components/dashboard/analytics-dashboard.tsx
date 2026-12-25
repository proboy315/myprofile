import Link from "next/link";
import { eventLabels, type AnalyticsData } from "@/lib/analytics-types";
import { cx } from "@/lib/cx";

const number = (value: number) => new Intl.NumberFormat("en").format(value);
const date = (value: string) => new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }).format(new Date(value + "T12:00:00Z"));

function Chart({ data }: { data: AnalyticsData }) {
  const max = Math.max(1, ...data.daily.map((row) => row.views));
  const width = 900, height = 220, inset = 8;
  const points = data.daily.map((row, i) => ({ x: inset + (i / Math.max(1, data.daily.length - 1)) * (width - inset * 2), y: height - inset - (row.views / max) * (height - inset * 2) }));
  const line = points.map((point, i) => `${i ? "L" : "M"}${point.x},${point.y}`).join(" ");
  const area = `${line} L${width - inset},${height} L${inset},${height} Z`;
  return (
    <div className="relative mt-6 rounded-xl border border-line bg-white p-4 sm:p-6">
      <svg viewBox={`0 0 ${width} ${height}`} className="h-52 w-full" role="img" aria-label={`Page views over ${data.days} days`}>
        <defs><linearGradient id="analytics-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#e4c16f" stopOpacity=".45"/><stop offset="100%" stopColor="#e4c16f" stopOpacity="0"/></linearGradient></defs>
        {[0.25, 0.5, 0.75].map((fraction) => <line key={fraction} x1="0" y1={height * fraction} x2={width} y2={height * fraction} stroke="#e4e2da" strokeDasharray="4 5"/>)}
        <path d={area} fill="url(#analytics-fill)"/>
        <path d={line} fill="none" stroke="#17140a" strokeWidth="3" strokeLinejoin="round"/>
        {points.map((point, i) => <circle key={i} cx={point.x} cy={point.y} r="3" fill="#17140a"><title>{`${date(data.daily[i].date)}: ${data.daily[i].views} views`}</title></circle>)}
      </svg>
      <div className="mt-2 flex justify-between text-sm text-muted"><span>{date(data.daily[0].date)}</span><span>{date(data.daily[data.daily.length - 1].date)}</span></div>
      {data.totals.views === 0 && <p className="absolute inset-x-0 top-1/2 -translate-y-1/2 text-center text-sm text-muted">No visits yet. Published pages are tracked automatically.</p>}
    </div>
  );
}

function Breakdown({ title, rows, empty }: { title: string; rows: { name: string; views: number }[]; empty: string }) {
  const total = rows.reduce((sum, row) => sum + row.views, 0);
  return <section className="rounded-2xl border border-line bg-white p-6"><h2 className="heading text-xl">{title}</h2>{rows.length ? <ul className="mt-5 grid gap-4">{rows.map((row) => <li key={row.name}><div className="flex justify-between gap-4 text-sm"><span className="font-medium">{row.name}</span><span className="text-muted">{number(row.views)}</span></div><div className="mt-2 h-1.5 rounded-full bg-wash"><div className="h-full rounded-full bg-ink" style={{ width: `${total ? row.views / total * 100 : 0}%` }}/></div></li>)}</ul> : <p className="mt-4 text-muted">{empty}</p>}</section>;
}

export function AnalyticsDashboard({ data, basePath = "/dashboard/analytics", token }: { data: AnalyticsData; basePath?: string; token?: string }) {
  const stats = [
    { label: "Page views", value: data.totals.views, note: `Last ${data.days} days` },
    { label: "Unique visitors", value: data.totals.visitors, note: "Anonymous, no cookies" },
    { label: data.scope === "all" ? "Published portfolios" : "Projects", value: data.scope === "all" ? data.totals.published : data.totals.projects, note: data.scope === "all" ? `${data.totals.portfolios} total` : "On your portfolio" },
    { label: "Messages", value: data.totals.messages, note: `Last ${data.days} days` },
  ];
  return <div>
    <div className="flex flex-wrap items-center justify-between gap-4"><div><h1 className="heading text-[2rem] lg:text-[2.5rem]">Analytics</h1><p className="mt-2 text-muted">{data.scope === "all" ? "All portfolios. Real traffic, stored in PostgreSQL." : "Your portfolio. Real traffic, stored in PostgreSQL."}</p></div><div className="flex gap-1 rounded-xl border border-line p-1" aria-label="Date range">{[7,30,90].map((days) => <Link key={days} href={`${basePath}?days=${days}${token ? `&token=${encodeURIComponent(token)}` : ""}`} aria-current={data.days === days ? "page" : undefined} className={cx("rounded-lg px-4 py-2 text-sm font-semibold", data.days === days ? "bg-ink text-white" : "hover:bg-wash")}>{days} days</Link>)}</div></div>
    <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{stats.map((stat) => <section key={stat.label} className="rounded-2xl border border-line bg-white p-6"><p className="text-sm font-medium text-muted">{stat.label}</p><p className="display mt-3 text-4xl">{number(stat.value)}</p><p className="mt-2 text-sm text-muted">{stat.note}</p></section>)}</div>
    <Chart data={data}/>
    <div className="mt-6 grid gap-6 lg:grid-cols-2"><Breakdown title="Top referrers" rows={data.referrers} empty="Direct visits appear here when someone opens a published page."/><Breakdown title="Devices" rows={data.devices} empty="Desktop, mobile and tablet traffic will appear here."/></div>
    <div className="mt-6 grid gap-6 lg:grid-cols-2"><section className="rounded-2xl border border-line bg-white p-6"><h2 className="heading text-xl">Top pages</h2>{data.pages.length ? <ul className="mt-4 divide-y divide-line">{data.pages.map((page) => <li key={page.path} className="flex justify-between gap-4 py-3"><div className="min-w-0"><p className="truncate font-semibold">{page.name}</p><p className="truncate text-sm text-muted">{page.path}</p></div><b>{number(page.views)}</b></li>)}</ul> : <p className="mt-4 text-muted">Share a published portfolio to start seeing its pages here.</p>}</section><section className="rounded-2xl border border-line bg-white p-6"><h2 className="heading text-xl">Recent activity</h2>{data.activity.length ? <ul className="mt-4 divide-y divide-line">{data.activity.slice(0, 7).map((event, i) => <li key={`${event.at}-${i}`} className="py-3"><p className="font-semibold">{eventLabels[event.kind] || event.kind}</p><p className="mt-0.5 text-sm text-muted">{event.name} · {new Intl.DateTimeFormat("en", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(event.at))}</p></li>)}</ul> : <p className="mt-4 text-muted">New portfolios, projects, messages and deploys appear here.</p>}</section></div>
    {data.countries.length > 0 && <div className="mt-6"><Breakdown title="Countries" rows={data.countries} empty="Country is available when Vercel provides it."/></div>}
    <p className="mt-6 text-sm text-muted">No raw IP addresses, emails or user agents are stored. Bots and owner previews are excluded. Updated {new Date(data.generatedAt).toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })}.</p>
  </div>;
}
