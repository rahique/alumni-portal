/**
 * The bits the student and mentor dashboards have in common.
 *
 * Both pages open with a title, a greeting, a sign-out button, and a row of
 * counters. Only the wording and the numbers differ, so they live here once.
 */

/**
 * Title row for a dashboard, with the sign-out button on the right.
 *
 * Sign-out is a form rather than an onClick handler: it posts straight to a
 * server action, which is what clears the auth cookie, and it keeps the page a
 * Server Component.
 *
 * @param {object} props
 * @param {string} props.title      e.g. "Student Dashboard".
 * @param {string} props.userName   Name to greet.
 * @param {Function} props.signOutAction  The role's sign-out server action.
 */
export function DashboardHeading({ title, userName, signOutAction }) {
  return (
    <div className="flex items-center justify-between">
      <div>
        <h1 className="text-3xl font-bold text-foreground">{title}</h1>
        <p className="mt-1 text-muted-foreground">Welcome back, {userName}</p>
      </div>

      <form action={signOutAction}>
        <button
          type="submit"
          className="rounded-lg border border-border px-4 py-2 text-sm font-medium text-foreground transition hover:bg-accent"
        >
          Sign Out
        </button>
      </form>
    </div>
  );
}

/**
 * Row of summary counters — two per row on mobile, four across on desktop.
 *
 * @param {object} props
 * @param {{ label: string, value: number }[]} props.stats
 */
export function StatGrid({ stats }) {
  return (
    <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => (
        <div
          key={stat.label}
          className="rounded-xl border border-border bg-card p-5 shadow-sm"
        >
          <p className="text-2xl font-bold text-success">{stat.value}</p>
          <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}
