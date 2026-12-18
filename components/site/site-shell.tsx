import { SiteNav } from '@/components/site/site-nav';
import { SiteFooter } from '@/components/site/site-footer';

// Navbar + footer for the engine pages (/hub). The home page renders the same navbar over its 3D experience.
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="site-shell">
      <SiteNav />
      <main>{children}</main>
      <SiteFooter />
    </div>
  );
}
