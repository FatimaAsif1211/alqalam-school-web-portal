"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Icon } from "@/components/common/Icons";
import { heroSlides } from "@/data/schoolData";

export default function HeroSlider() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  const totalSlides = heroSlides.length;

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % totalSlides);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  useEffect(() => {
    if (!isPaused) {
      timerRef.current = setInterval(nextSlide, 5500);
    }
    return () => clearInterval(timerRef.current);
  }, [isPaused, currentIndex]);

  const current = heroSlides[currentIndex];

  return (
    <section
      className="hero-slider-section"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      aria-label="Homepage hero banner slider"
    >
      <div
        className="hero-slide"
        style={{ backgroundImage: `url(${current.image})` }}
      >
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

      {/* Navigation Controls */}
      <button
        onClick={prevSlide}
        className="hero-nav-arrow hero-arrow-prev"
        aria-label="Previous Slide"
      >
        <Icon name="chevron-left" size={22} />
      </button>

      <button
        onClick={nextSlide}
        className="hero-nav-arrow hero-arrow-next"
        aria-label="Next Slide"
      >
        <Icon name="chevron-right" size={22} />
      </button>

      {/* Pagination Indicators */}
      <div className="hero-pagination">
        {heroSlides.map((slide, idx) => (
          <button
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
