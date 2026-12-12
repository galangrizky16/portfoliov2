import SiteNav from "@/components/site-nav";
import StartScreen from "@/components/start-screen";
import HomeView from "./home-view";

/* Beranda: hero, momen peralihan, lalu keahlian. Isinya ada di HomeView
   karena bahasa dan beberapa animasi berjalan di klien; kerangka halaman
   tetap dirender di server. */
export default function Home() {
  return (
    <>
      <StartScreen />
      <SiteNav />
      <noscript
        dangerouslySetInnerHTML={{
          __html:
            "<style>[data-hero-step],[data-anim]{opacity:1!important;transform:none!important;animation:none!important}[data-line]{transform:scaleX(1)!important}</style>",
        }}
      />
      <HomeView />
    </>
  );
}
