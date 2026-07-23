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

const STATS = [
  { icon: UserGroupIcon, value: "10K+", label: "Alumni Worldwide" },
  { icon: Globe02Icon, value: "50+", label: "Countries" },
  { icon: StudentsIcon, value: "500+", label: "Active Students" },
  { icon: ChartIncreaseIcon, value: "98%", label: "Placement Rate" },
] as const;

export default function HomePage() {
  return (
    <div className="bg-background text-foreground">
      {/* Hero */}
      <section className="relative border-b border-border">
        <div className="absolute inset-0">
          <Image
            src={LANDING_IMAGES.heroCampus}
            alt=""
            fill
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
            Search and connect with graduates from every batch, department, and industry.
          </p>

          <div className="mt-10 w-full max-w-2xl">
            <form action="/search" className="flex h-[50px] overflow-hidden border border-white/10 bg-white/5">
              <div className="flex items-center pl-4">
                <LandingIcon icon={Search01Icon} size={18} color="rgba(255,255,255,0.5)" />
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
              <select
                name="department"
                defaultValue=""
                className="min-w-0 flex-1 border border-white/10 bg-white/5 py-[13px] pl-6 text-sm text-white/60 focus:outline-none focus:ring-1 focus:ring-success/40"
                aria-label="Department filter"
              >
                <option value="">All Department</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept} className="bg-card text-foreground">
                    {dept}
                  </option>
                ))}
              </select>
              <select
                name="batch"
                defaultValue=""
                className="min-w-0 flex-1 border border-white/10 bg-white/5 py-[13px] pl-6 text-sm text-white/60 focus:outline-none focus:ring-1 focus:ring-success/40"
                aria-label="Batch filter"
              >
                <option value="">All Batch</option>
                {BATCH_YEARS.map((year) => (
                  <option key={year} value={year} className="bg-card text-foreground">
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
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
                <p className="text-4xl font-extrabold text-foreground">{stat.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <LandingFeatures />

      {/* Gallery CTA */}
      <section className="border-b border-border px-8 py-24">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col items-start justify-between gap-8 border border-border p-8 sm:flex-row sm:items-center sm:p-14">
            <div className="flex items-start gap-8">
              <LandingIcon icon={UserGroupIcon} size={80} className="opacity-40" />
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
              <LandingIcon icon={ArrowRight01Icon} size={16} color="var(--primary-foreground)" />
            </Link>
          </div>
        </div>
      </section>

      {/* Join Community */}
      <section className="relative overflow-hidden">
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
          <LandingIcon icon={GraduationCapIcon} size={72} className="opacity-60" />

          <p className="mt-8 text-xs uppercase tracking-[1.2px] text-success">Join the Community</p>

          <h2 className="mt-4 text-4xl font-black leading-tight sm:text-6xl sm:leading-[60px]">
            Ready to reconnect?
            <br />
            <span className="text-success">Join us today.</span>
          </h2>

          <p className="mt-5 max-w-lg text-lg text-white/50">
            Create your free account and become part of a thriving network of graduates and students.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/alumni/signup"
              className="inline-flex items-center justify-center gap-2 bg-primary px-8 py-3.5 text-base font-semibold text-primary-foreground transition hover:bg-primary-hover"
            >
              Sign Up as Alumni
              <LandingIcon icon={ArrowRight01Icon} size={16} color="var(--primary-foreground)" />
            </Link>
            <Link
              href="/student/signup"
              className="inline-flex items-center justify-center gap-2 border border-white/20 px-8 py-3.5 text-base font-medium text-white/70 transition hover:border-white/30 hover:text-white"
            >
              Sign Up as Student
              <LandingIcon icon={ArrowRight01Icon} size={16} color="rgba(255,255,255,0.7)" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
