"use client";

import React, { useState, useEffect } from "react";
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
import { apiService } from "@/services/apiService";

export default function HomePage() {
  const [homeData, setHomeData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiService
      .getHomeSummary()
      .then((data) => {
        if (active) setHomeData(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const school = homeData?.school || null;

  return (
    <>
      <Header school={school} />
      <main>
        <HeroSlider school={school} />
        <QuickAccess />
        <AboutSection school={school} />
        <DualBanners admissionOverview={homeData?.admissionOverview || null} />
        <SchoolLifeCarousel />
        <AnnouncementsEvents
          announcements={homeData?.featuredAnnouncements || []}
          events={homeData?.upcomingEvents || []}
          loading={loading}
        />
        <GalleryPreview
          galleryItems={homeData?.galleryPreview || []}
          loading={loading}
        />
        <Testimonials />
        <CallToAction school={school} />
      </main>
      <Footer school={school} />
    </>
  );
}
