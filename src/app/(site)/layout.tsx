import { Header, SiteTabBar } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { OpenAppHome } from "@/components/site/open-app-home";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col pb-[var(--tabbar-h)] lg:pb-0">
      <OpenAppHome />
      <Header />
      <main id="main" className="flex-1">{children}</main>
      <Footer />
      <SiteTabBar />
    </div>
  );
}
