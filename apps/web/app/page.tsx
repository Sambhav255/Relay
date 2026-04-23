import Link from "next/link";

const routes = [
  {
    href: "/pulse",
    title: "Market Pulse",
    description:
      "Scan NYISO signals, linked research, and the week’s core narratives.",
  },
  {
    href: "/radar",
    title: "Account Radar",
    description:
      "Inspect account fit, evidence, and outreach context before sending email.",
  },
  {
    href: "/playbook",
    title: "Launch Playbook",
    description:
      "Week-one operating brief for NYISO launch execution and prioritization.",
  },
];

export default function HomePage() {
  return (
    <main className="mx-auto flex w-full max-w-[1200px] flex-col gap-12 px-6 py-10 md:px-10">
      <section className="space-y-4 border border-border bg-card p-8">
        <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
          Relay
        </p>
        <h1 className="max-w-3xl text-3xl font-semibold leading-tight text-foreground md:text-4xl">
          An AI-native Growth Associate operating system for Modo’s NYISO
          launch.
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-muted-foreground">
          Relay composes four MCP tools into three operator views so a single
          Growth Associate can identify who to reach, what to say, and what
          research to ship each week.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {routes.map((route) => (
          <Link
            key={route.href}
            href={route.href}
            className="group border border-border bg-card p-5 transition-colors hover:border-primary"
          >
            <p className="text-xs uppercase tracking-[0.08em] text-muted-foreground">
              Agent
            </p>
            <h2 className="mt-2 text-lg font-semibold text-foreground">
              {route.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              {route.description}
            </p>
            <p className="mt-4 text-sm font-medium text-primary group-hover:underline">
              Open
            </p>
          </Link>
        ))}
      </section>

      <footer className="border-t border-border pt-5 text-sm text-muted-foreground">
        Built by Sambhav Lamichhane for Modo Energy&apos;s Growth Associate
        interview, April 2026.
      </footer>
    </main>
  );
}
