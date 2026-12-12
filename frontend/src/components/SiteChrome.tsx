"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import BreakingTicker from "@/components/BreakingTicker";
import GlobalPopupAd from "@/components/GlobalPopupAd";
import BrandLogo from "@/components/BrandLogo";

export default function SiteChrome({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isAdminStudio = pathname.startsWith("/admin");

  if (isAdminStudio) {
    return <>{children}</>;
  }

  return (
    <>
      <BreakingTicker />
      <Navbar />
      <main className="flex-1">{children}</main>
      <GlobalPopupAd />

      <footer className="bg-[#071019] border-t border-slate-800 mt-16 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-slate-800/80">
            <div className="md:col-span-5 space-y-3">
              <Link href="/" className="inline-flex items-center">
                <BrandLogo className="h-10" />
              </Link>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-sm">
                Portal media independen untuk berita gaming, benchmark hardware, ulasan komik &amp; anime, serta radar diskon game harian.
              </p>
            </div>

            <div className="md:col-span-2 space-y-2.5 text-xs">
              <p className="font-extrabold uppercase tracking-wider text-[#D4AF37]">
                Kanal Utama
              </p>
              <ul className="space-y-2 text-slate-300">
                <li>
                  <Link href="/category/gaming" className="hover:text-[#FDE047]">
                    Gaming
                  </Link>
                </li>
                <li>
                  <Link href="/category/tech" className="hover:text-[#FDE047]">
                    Tech &amp; Hardware
                  </Link>
                </li>
                <li>
                  <Link href="/category/comics" className="hover:text-[#FDE047]">
                    Comics
                  </Link>
                </li>
                <li>
                  <Link href="/category/anime" className="hover:text-[#FDE047]">
                    Anime
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-2 space-y-2.5 text-xs">
              <p className="font-extrabold uppercase tracking-wider text-[#D4AF37]">
                Komunitas
              </p>
              <ul className="space-y-2 text-slate-300">
                <li>
                  <Link href="/deals" className="hover:text-[#FDE047]">
                    Deals &amp; Freebies
                  </Link>
                </li>
                <li>
                  <Link href="/leaderboard" className="hover:text-[#FDE047]">
                    Leaderboard EXP
                  </Link>
                </li>
                <li>
                  <Link href="/profile" className="hover:text-[#FDE047]">
                    Profil &amp; Lencana
                  </Link>
                </li>
                <li>
                  <Link href="/rss.xml" className="hover:text-[#FDE047]">
                    RSS Feed
                  </Link>
                </li>
              </ul>
            </div>

            <div className="md:col-span-3 space-y-2.5 text-xs">
              <p className="font-extrabold uppercase tracking-wider text-[#D4AF37]">
                Informasi &amp; Kredibilitas
              </p>
              <ul className="space-y-2 text-slate-300">
                <li>
                  <Link href="/about" className="hover:text-[#FDE047]">
                    About Us (Tentang Redaksi)
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-[#FDE047]">
                    Contact Us &amp; Partnership
                  </Link>
                </li>
                <li>
                  <Link href="/privacy-policy" className="hover:text-[#FDE047]">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/disclaimer" className="hover:text-[#FDE047]">
                    Disclaimer &amp; Etika Review
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} Intense Gaming (intensegaming.id). All rights reserved.</p>
            <div className="flex items-center gap-4">
              <Link href="/sitemap.xml" className="hover:text-slate-300">
                Sitemap
              </Link>
              <Link href="/rss.xml" className="hover:text-slate-300">
                RSS
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}
