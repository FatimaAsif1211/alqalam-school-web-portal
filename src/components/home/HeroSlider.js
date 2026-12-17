"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { Icon } from "@/components/common/Icons";

export default function HeroSlider({ school = null }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const schoolName = school?.name || "Al-Qalam Grammar School";
  const campus = school?.campus || "Muhammadi Town, Arifwala Campus";
  const introduction =
    school?.introduction ||
    "Nurturing young minds with quality education, strong values and a vision for a better future.";

  const slides = [
    {
      id: 1,
      badge: `${schoolName} • ${campus}`,
      titlePart1: "Knowledge Today,",
      titlePart2: "A Brighter Tomorrow",
      description: introduction,
      primaryCtaText: "School Profile",
      primaryCtaLink: "/school-profile",
      secondaryCtaText: "Admission Guide",
      secondaryCtaLink: "/admissions",
      image: "/images/hero-campus.jpg",
      imageAlt: `${schoolName} ${campus} main building`,
      objectPosition: "center 32%",
    },
    {
      id: 2,
      badge: "In-Person Admissions • Arifwala Campus",
      titlePart1: "Empowering Students",
      titlePart2: "For Bright Futures",
      description:
        "Modern classrooms, qualified faculty, and character-building environments for holistic student growth.",
      primaryCtaText: "Admission Info",
      primaryCtaLink: "/admissions",
      secondaryCtaText: "View Classes",
      secondaryCtaLink: "/academics",
      image: "/images/about-campus.jpg",
      imageAlt: `Modern library and learning environment at ${schoolName}`,
      objectPosition: "center center",
    },
    {
      id: 3,
      badge: "Academic Excellence & Moral Character",
      titlePart1: "Inspiring Leadership,",
      titlePart2: "Fostering Integrity",
      description:
        "Combining standard modern curriculum with high moral principles to prepare students for academic and personal excellence.",
      primaryCtaText: "Meet Faculty",
      primaryCtaLink: "/faculty",
      secondaryCtaText: "Campus Gallery",
      secondaryCtaLink: "/gallery",
      image: "/images/event-assembly.jpg",
      imageAlt: `Student STEM and co-curricular activities at ${schoolName}`,
      objectPosition: "center 25%",
    },
  ];

  const totalSlides = slides.length;

  const nextSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  }, [totalSlides]);

  const prevSlide = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  }, [totalSlides]);

  useEffect(() => {
    if (isPaused) return undefined;
    const timer = setInterval(nextSlide, 5500);
    return () => clearInterval(timer);
  }, [isPaused, nextSlide]);

  const current = slides[currentIndex];

  return (
    <section
      className="hero-slider-section"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Homepage hero banner slider"
    >
      <div className="hero-slide">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={current.image}
          alt={current.imageAlt || current.badge}
          className="hero-slide-bg"
          style={{ objectPosition: current.objectPosition || "center" }}
          loading="eager"
          decoding="async"
        />
        <div className="hero-slide-overlay" />

        <div className="container" style={{ position: "relative", zIndex: 3, width: "100%" }}>
          <div className="hero-content">
            <div className="hero-badge-pill">
              <span className="hero-badge-line" />
              <span>{current.badge}</span>
            </div>

            <h1 className="hero-heading">
              {current.titlePart1}{" "}
              <span className="hero-heading-gold">{current.titlePart2}</span>
            </h1>

            <p className="hero-description">{current.description}</p>

            <div className="hero-actions">
              <Link href={current.primaryCtaLink} className="btn btn-accent btn-lg">
                <span>{current.primaryCtaText}</span>
                <Icon name="arrow-right" size={16} />
              </Link>
              <Link href={current.secondaryCtaLink} className="btn btn-outline-white btn-lg">
                <span>{current.secondaryCtaText}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={prevSlide}
        className="hero-nav-arrow hero-arrow-prev"
        aria-label="Previous Slide"
      >
        <Icon name="chevron-left" size={22} />
      </button>

      <button
        type="button"
        onClick={nextSlide}
        className="hero-nav-arrow hero-arrow-next"
        aria-label="Next Slide"
      >
        <Icon name="chevron-right" size={22} />
      </button>

      <div className="hero-pagination">
        {slides.map((slide, idx) => (
          <button
            type="button"
            key={slide.id}
            onClick={() => setCurrentIndex(idx)}
            className={`hero-dot ${idx === currentIndex ? "active" : ""}`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>
    </section>
  );
}
