import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight01Icon,
  ChartIncreaseIcon,
  Globe02Icon,
  GraduationCapIcon,
  Search01Icon,
  StudentsIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { LandingFeatures } from "@/components/landing/LandingFeatures";
import { LandingIcon } from "@/components/landing/LandingIcon";
import { DEPARTMENTS, BATCH_YEARS } from "@/lib/constants";
import { LANDING_IMAGES } from "@/lib/landing-assets";
import { createClient } from "@/lib/supabase/server";


// Get the number of alumni
async function getAlumniCount() {
  const supabase = await createClient();
  const response  = await supabase.from("profiles").select("*").eq("role", "alumni");
  const len = response.data.length;
  return len;
}
// Get the number of students
async function getStudentsCount() {
  const supabase = await createClient();
  const response  = await supabase.from("profiles").select("*").eq("role", "student");
  const len = response.data.length;
  return len;
}
// Headline numbers under the hero. Hardcoded marketing copy, not live counts.
const STATS = [
  { icon: UserGroupIcon, value: `${await getAlumniCount()}`, label: "Alumni Worldwide" },
  { icon: Globe02Icon, value: "4+", label: "Countries" },
  { icon: StudentsIcon, value: `${await getStudentsCount()}`, label: "Active Students" },
  { icon: ChartIncreaseIcon, value: "98%", label: "Placement Rate" },
];

/**
 * The public landing page — the first thing a visitor sees.
 *
 * Five stacked bands: hero with a search box, the stats strip, the feature grid,
 * a nudge toward the gallery, and a signup call to action at the bottom.
 */
export default async function HomePage() {
  return (
    <div className="bg-background text-foreground">
      <HeroSection />
      <StatsSection />
      <LandingFeatures />
      <GalleryCallToAction />
      <JoinCommunitySection />
    </div>
  );
}

/**
 * Full-bleed campus photo with the main headline and a search form over it.
 * The form GETs to /search, so the query ends up in the URL and is shareable.
 */
function HeroSection() {
  return (
    <section className="relative border-b border-border">
      {/* Background photo plus a dark scrim, so white text stays readable
          whatever the image underneath looks like. */}
      <div className="absolute inset-0">
        <Image
          src={LANDING_IMAGES.heroCampus}
          alt=""
          fill
          // This is the largest image above the fold, so load it first.
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/65" />
      </div>

      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-8 pb-28 pt-24 text-center text-white">
        <h1 className="text-5xl font-black tracking-[-1.8px] sm:text-7xl sm:leading-[72px]">
          Find Your
          <br />
          <span className="text-success">Alumni</span>
        </h1>
        <p className="mt-4 max-w-md text-base text-white/50">
          Search and connect with graduates from every batch, department, and
          industry.
        </p>

        <div className="mt-10 w-full max-w-2xl">
          <form
            action="/search"
            className="flex h-[50px] overflow-hidden border border-white/10 bg-white/5"
          >
            <div className="flex items-center pl-4">
              <LandingIcon
                icon={Search01Icon}
                size={18}
                color="rgba(255,255,255,0.5)"
              />
            </div>
            <input
              type="text"
              name="q"
              placeholder="Search by name, role, or company…"
              className="min-w-0 flex-1 bg-transparent px-4 text-sm text-white placeholder:text-white/30 focus:outline-none"
            />
            <button
              type="submit"
              className="shrink-0 bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
            >
              Search
            </button>
          </form>

          <div className="mt-2 flex gap-2">
            <HeroFilter
              name="department"
              label="Department filter"
              allLabel="All Department"
              options={DEPARTMENTS}
            />
            <HeroFilter
              name="batch"
              label="Batch filter"
              allLabel="All Batch"
              options={BATCH_YEARS}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * One of the translucent dropdowns under the hero search box.
 * Options need an explicit background because the browser renders the popup
 * list opaquely, ignoring the see-through styling of the closed control.
 */
function HeroFilter({ name, label, allLabel, options }) {
  return (
    <select
      name={name}
      defaultValue=""
      aria-label={label}
      className="min-w-0 flex-1 border border-white/10 bg-white/5 py-[13px] pl-6 text-sm text-white/60 focus:outline-none focus:ring-1 focus:ring-success/40"
    >
      <option value="">{allLabel}</option>
      {options.map((option) => (
        <option key={option} value={option} className="bg-card text-foreground">
          {option}
        </option>
      ))}
    </select>
  );
}

/**
 * The four-up stats strip.
 *
 * The borders are fiddly because the grid reflows: two columns on mobile (so
 * every left-hand cell needs a right border and the top row a bottom one) and
 * four in a single row on desktop (dividers between, none after the last).
 */
 function  StatsSection() {
  return (
    <section className="border-b border-border">
      <div className="mx-auto grid max-w-5xl grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat, index) => (
          <div
            key={stat.label}
            className={`flex flex-col items-center gap-5 px-8 py-12 ${
              index < STATS.length - 1 ? "lg:border-r lg:border-border" : ""
            } ${index % 2 === 0 ? "border-r border-border lg:border-r" : ""} ${
              index < 2 ? "border-b border-border lg:border-b-0" : ""
            }`}
          >
            <LandingIcon icon={stat.icon} size={56} />
            <div className="text-center">
              <p className="text-4xl font-extrabold text-foreground">
                {stat.value}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

/** Bordered panel pointing visitors at the alumni gallery. */
function GalleryCallToAction() {
  return (
    <section className="border-b border-border px-8 py-24">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-col items-start justify-between gap-8 border border-border p-8 sm:flex-row sm:items-center sm:p-14">
          <div className="flex items-start gap-8">
            <LandingIcon
              icon={UserGroupIcon}
              size={80}
              className="opacity-40"
            />
            <div>
              <span className="inline-block border border-[rgba(0,166,62,0.3)] bg-secondary px-3 py-1 text-xs text-success">
                Alumni Gallery
              </span>
              <h2 className="mt-3 text-3xl font-extrabold leading-tight text-foreground sm:text-4xl">
                Meet the faces
                <br />
                shaping the world.
              </h2>
            </div>
          </div>

          <Link
            href="/gallery"
            className="inline-flex shrink-0 items-center gap-2 bg-primary px-7 py-3 text-sm font-semibold text-primary-foreground transition hover:bg-primary-hover"
          >
            View Gallery
            <LandingIcon
              icon={ArrowRight01Icon}
              size={16}
              color="var(--primary-foreground)"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}

/**
 * Closing band with the two signup buttons.
 * Alumni gets the filled button since recruiting mentors is the harder sell.
 */
function JoinCommunitySection() {
  return (
    <section className="relative overflow-hidden">
      {/* Photo, a gradient fading into the page background, then a flat dark
          layer on top to hold the text contrast steady. */}
      <div className="absolute inset-0">
        <Image
          src={LANDING_IMAGES.communityBg}
          alt=""
          fill
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-black/20 to-transparent" />
        <div className="absolute inset-0 bg-black/75" />
      </div>

      <div className="relative mx-auto flex max-w-3xl flex-col items-center px-8 py-28 text-center text-white">
        <LandingIcon
          icon={GraduationCapIcon}
          size={72}
          className="opacity-60"
        />

        <p className="mt-8 text-xs uppercase tracking-[1.2px] text-success">
          Join the Community
        </p>

        <h2 className="mt-4 text-4xl font-black leading-tight sm:text-6xl sm:leading-[60px]">
          Ready to reconnect?
          <br />
          <span className="text-success">Join us today.</span>
        </h2>

        <p className="mt-5 max-w-lg text-lg text-white/50">
          Create your free account and become part of a thriving network of
          graduates and students.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link
            href="/alumni/signup"
            className="inline-flex items-center justify-center gap-2 bg-primary px-8 py-3.5 text-base font-semibold text-primary-foreground transition hover:bg-primary-hover"
          >
            Sign Up as Alumni
            <LandingIcon
              icon={ArrowRight01Icon}
              size={16}
              color="var(--primary-foreground)"
            />
          </Link>
          <Link
            href="/student/signup"
            className="inline-flex items-center justify-center gap-2 border border-white/20 px-8 py-3.5 text-base font-medium text-white/70 transition hover:border-white/30 hover:text-white"
          >
            Sign Up as Student
            <LandingIcon
              icon={ArrowRight01Icon}
              size={16}
              color="rgba(255,255,255,0.7)"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
