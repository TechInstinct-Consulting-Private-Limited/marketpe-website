
import SearchBar from "@/components/common/SearchBar";
import BannerCarousel from "@/components/home/BannerCarousel";
import CategoryNavigation from "@/components/home/CategoryNavigation";
import MarketOverview from "@/components/home/MarketOverview";
import PredictionContests from "@/components/home/PredictionContests";
import Leaderboard from "@/components/home/Leaderboard";
import HowToPlay from "@/components/home/HowToPlay";

export default function Home() {
  return (
    <main
      id="home"
      className="min-h-[calc(100vh-72px)] w-full bg-[#F5F7FA]"
    >
      <h1 className="sr-only">
        MarketPe Market Prediction Platform
      </h1>

      <div className="flex w-full flex-col gap-6 px-3 py-5 sm:px-4 md:px-6 lg:px-8">

        <SearchBar />

        <BannerCarousel />

        <CategoryNavigation />

        <MarketOverview />

        <PredictionContests variant="featured" />

        <Leaderboard />

        <HowToPlay />

      </div>
    </main>
  );
}
