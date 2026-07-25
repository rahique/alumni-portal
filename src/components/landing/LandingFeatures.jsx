import {
  Briefcase01Icon,
  Calendar03Icon,
  FlowConnectionIcon,
  UserListIcon,
} from "@hugeicons/core-free-icons";
import { LandingIcon } from "@/components/landing/LandingIcon";

// The four selling points, in the order they appear across the row.
// `highlighted` lifts one tile out of the row with a lighter background.
const FEATURES = [
  {
    icon: UserListIcon,
    title: "Alumni List",
    desc: "Browse and discover graduates across all departments, years, and industries worldwide.",
    highlighted: true,
  },
  {
    icon: Calendar03Icon,
    title: "Meeting Schedule",
    desc: "Plan and join alumni meetups, reunions, webinars, and campus events all in one place.",
    highlighted: false,
  },
  {
    icon: FlowConnectionIcon,
    title: "Connections",
    desc: "Build your professional network by connecting directly with fellow alumni and current students.",
    highlighted: false,
  },
  {
    icon: Briefcase01Icon,
    title: "Career Advice",
    desc: "Get guidance from experienced alumni mentors and access curated resources for your career journey.",
    highlighted: false,
  },
];

/**
 * The "Everything you need in one place" band on the landing page — a four-up
 * grid of feature tiles that stacks down to two columns, then one, on smaller
 * screens.
 */
export function LandingFeatures() {
  return (
    <section className="border-b border-border px-8 py-24">
      <div className="mx-auto max-w-5xl">
        <h2 className="text-4xl font-extrabold leading-tight text-foreground sm:text-5xl">
          Everything you need
          <br />
          in one place.
        </h2>

        <div className="mt-16 overflow-hidden border border-border bg-accent">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((feature) => (
              <div
                key={feature.title}
                className={`flex flex-col gap-6 p-8 ${
                  feature.highlighted ? "bg-card" : "bg-background"
                }`}
              >
                <LandingIcon
                  icon={feature.icon}
                  size={80}
                  // Fade the icons on the non-highlighted tiles so the first one
                  // draws the eye.
                  className={feature.highlighted ? undefined : "opacity-20"}
                />
                <div>
                  <h3 className="text-[15px] font-semibold text-foreground">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {feature.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
