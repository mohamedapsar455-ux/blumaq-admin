import useSiteData from '@/hooks/useSiteData';
import useHomepageData from '@/hooks/useHomepageData';
import useGsapAnimations from '@/hooks/useGsapAnimations';
import HeroSlider from '@/components/home/HeroSlider';
import StoriesStrip from '@/components/home/StoriesStrip';
import BentoGrid from '@/components/home/BentoGrid';
import ProductRail from '@/components/home/ProductRail';
import PromoDuo from '@/components/home/PromoDuo';
import PosterStrip from '@/components/home/PosterStrip';
import PromiseBand from '@/components/home/PromiseBand';
import PriceGrid from '@/components/home/PriceGrid';
import RecommendedFeed from '@/components/home/RecommendedFeed';
import UspCounters from '@/components/home/UspCounters';
import FourCs from '@/components/home/FourCs';
import ReelsStrip from '@/components/home/ReelsStrip';
import StoreBlock from '@/components/home/StoreBlock';

export default function HomePage() {
  const { categories } = useSiteData();
  const { trending, gifts, loading } = useHomepageData();
  useGsapAnimations([loading]);

  return (
    <main>
      <HeroSlider />
      <StoriesStrip categories={categories} />
      <BentoGrid categories={categories} />
      <ProductRail
        id="trend"
        kick="Trending now"
        title="Bestsellers &amp; <em>new arrivals</em>"
        viewAllHref="/shop?tag=Bestseller"
        viewAllText="View all"
        products={trending}
        loading={loading}
      />
      <PromoDuo />
      <PosterStrip />
      <PromiseBand />
      <PriceGrid />
      <ProductRail
        id="gifts"
        kick="Gifts they will treasure"
        title="Gifts <em>under ₹40K</em>"
        viewAllHref="/shop?price=u25"
        viewAllText="View all"
        products={gifts}
        loading={loading}
      />
      <RecommendedFeed />
      <UspCounters />
      <FourCs />
      <ReelsStrip />
      <StoreBlock />
    </main>
  );
}
