import { Host_Grotesk } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/ThemeProvider";

// Self-hosted by Next at build time, so there's no request to Google at runtime.
// The CSS variable lets Tailwind reference the font family.
const hostGrotesk = Host_Grotesk({
  subsets: ["latin"],
  variable: "--font-host-grotesk",
  // "swap" shows fallback text immediately rather than leaving a blank gap.
  display: "swap",
});

export const metadata = {
  title: "Alumni Portal",
  description:
    "Connect students with alumni mentors for career guidance and mentorship.",
};

/**
 * The outermost layout, wrapping every page in the app.
 *
 * Its job is to set up the three things everything else depends on: the <html>
 * document itself, the font, and the theme provider.
 */
export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${hostGrotesk.variable} h-full`}
      // next-themes sets the theme class on <html> before React hydrates, which
      // React would otherwise flag as a mismatch.
      suppressHydrationWarning
    >
      <body
        className={`${hostGrotesk.className} min-h-full bg-background text-foreground antialiased`}
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
