import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";

/**
 * Layout for the main site: landing page, gallery, and both dashboards.
 *
 * Gives them all the shared header and footer. The auth pages sit in the (auth)
 * route group instead, because they use a different header of their own.
 *
 * flex-1 on <main> pushes the footer to the bottom even on short pages.
 */
export default function MainLayout({ children }) {
  return (
    <div className="flex min-h-full flex-col bg-background">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
