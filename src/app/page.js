import Header from "@/components/common/Header";
import Footer from "@/components/common/Footer";
import HeroSlider from "@/components/home/HeroSlider";
import QuickAccess from "@/components/home/QuickAccess";
import AboutSection from "@/components/home/AboutSection";
import DualBanners from "@/components/home/DualBanners";
import SchoolLifeCarousel from "@/components/home/SchoolLifeCarousel";
import AnnouncementsEvents from "@/components/home/AnnouncementsEvents";
import GalleryPreview from "@/components/home/GalleryPreview";
import Testimonials from "@/components/home/Testimonials";
import CallToAction from "@/components/home/CallToAction";

export default function HomePage() {
  return (
    <>
      <Header />
      <main>
        {/* 1. Hero Slider */}
        <HeroSlider />

        {/* 2. Quick Access Floating Bar */}
        <QuickAccess />

        {/* 3. About School & Legacy */}
        <AboutSection />

        {/* 4. Academics & Admissions Dual Visual Cards */}
        <DualBanners />

        {/* 5. School Life Horizontal Carousel */}
        <SchoolLifeCarousel />

        {/* 6. Announcements & Upcoming Events with Courtyard Photo */}
        <AnnouncementsEvents />

        {/* 7. Gallery Preview with Lightbox */}
        <GalleryPreview />

        {/* 8. Parent & Alumni Feedback */}
        <Testimonials />

        {/* 9. Final Admissions / Contact Call To Action Banner */}
        <CallToAction />
      </main>
      <Footer />
    </>
  );
}
