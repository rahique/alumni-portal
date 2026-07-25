"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";

/**
 * Wraps the app in next-themes so light/dark mode works.
 *
 * `attribute="class"` puts a `dark` class on <html>, which is what our Tailwind
 * colour variables key off. The choice is remembered in localStorage, and we
 * start in dark mode for visitors who haven't picked one yet.
 */
export function ThemeProvider({ children }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      storageKey="alumni-portal-theme"
      // Stops every colour on the page animating at once when you flip themes.
      disableTransitionOnChange
    >
      {children}
    </NextThemesProvider>
  );
}
