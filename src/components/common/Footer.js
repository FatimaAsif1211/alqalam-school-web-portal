"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Icon, SchoolLogo } from "@/components/common/Icons";
import { apiService } from "@/services/apiService";

export default function Footer({ school: initialSchool = null }) {
  const [school, setSchool] = useState(initialSchool);

  useEffect(() => {
    if (initialSchool) {
      setSchool(initialSchool);
      return;
    }
    let active = true;
    apiService
      .getPublicProfile()
      .then((data) => {
        if (active && data) setSchool(data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialSchool]);

  const schoolName = school?.name || "Al-Qalam Grammar School";
  const campus = school?.campus || "Muhammadi Town, Arifwala Campus";
  const tagline = school?.tagline || "Quality Education • Strong Values • Bright Future";
  const intro =
    school?.introduction ||
    "Dedicated to delivering exemplary academic standards, strong character development, and modern facilities to cultivate responsible citizens.";
  const address = school?.address || campus;
  const email = school?.email || school?.contact || "info@alqalam.edu";
  const phone = school?.phone || "Contact campus office";
  const timings = school?.timings || school?.officeTimings || "Monday - Saturday: 8:00 AM - 1:30 PM";

  return (
    <footer className="main-footer">
      <div className="footer-top-curve" />

      <div className="container">
        <div className="footer-content">
          {/* Column 1: School Identity & Tagline */}
          <div className="footer-brand-col">
            <SchoolLogo size="default" variant="dark" showText={true} />
            <span className="footer-tagline-pill">{tagline}</span>
            <p className="footer-intro">{intro}</p>
          </div>

          {/* Column 2: Quick Links */}
          <div>
            <h4 className="footer-col-title">Quick Links</h4>
            <ul className="footer-links-list">
              <li>
                <Link href="/" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>Home</span>
                </Link>
              </li>
              <li>
                <Link href="/school-profile" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>School Profile</span>
                </Link>
              </li>
              <li>
                <Link href="/about" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>About School</span>
                </Link>
              </li>
              <li>
                <Link href="/academics" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>Academics & Classes</span>
                </Link>
              </li>
              <li>
                <Link href="/faculty" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>Faculty Directory</span>
                </Link>
              </li>
              <li>
                <Link href="/admissions" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>Admissions Guide</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Updates & Policies */}
          <div>
            <h4 className="footer-col-title">Updates & Media</h4>
            <ul className="footer-links-list">
              <li>
                <Link href="/announcements" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>Announcements</span>
                </Link>
              </li>
              <li>
                <Link href="/events" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>School Events</span>
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>Photo Gallery</span>
                </Link>
              </li>
              <li>
                <Link href="/contact" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>Contact School</span>
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>Privacy Policy</span>
                </Link>
              </li>
              <li>
                <Link href="/terms" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>Terms & Conditions</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Dynamic Contact Information */}
          <div>
            <h4 className="footer-col-title">Contact Us</h4>
            <div className="footer-contact-list">
              <div className="footer-contact-item">
                <span className="footer-contact-icon">
                  <Icon name="map-pin" size={18} />
                </span>
                <span>
                  {campus}
                  <br />
                  {address}
                </span>
              </div>

              <div className="footer-contact-item">
                <span className="footer-contact-icon">
                  <Icon name="mail" size={18} />
                </span>
                <span>{email}</span>
              </div>

              <div className="footer-contact-item">
                <span className="footer-contact-icon">
                  <Icon name="phone" size={18} />
                </span>
                <span>
                  {phone}
                  {school?.alternatePhone ? ` / ${school.alternatePhone}` : ""}
                </span>
              </div>

              <div className="footer-contact-item">
                <span className="footer-contact-icon">
                  <Icon name="clock" size={18} />
                </span>
                <span>{timings}</span>
              </div>

              <div className="footer-socials">
                <Link
                  href="/contact"
                  className="footer-social-btn"
                  title="Contact & Location"
                >
                  <Icon name="map-pin" size={16} />
                </Link>
                <Link
                  href="/admin/login"
                  className="footer-social-btn"
                  title="Administrator Portal Login"
                >
                  <Icon name="settings" size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="footer-bottom-bar">
          <div className="footer-bottom-content">
            <div>© 2026 {schoolName}. All Rights Reserved.</div>

            <div className="footer-bottom-links" style={{ flexWrap: "wrap" }}>
              <Link href="/" className="footer-bottom-link">Home</Link>
              <span>•</span>
              <Link href="/school-profile" className="footer-bottom-link">Profile</Link>
              <span>•</span>
              <Link href="/about" className="footer-bottom-link">About</Link>
              <span>•</span>
              <Link href="/academics" className="footer-bottom-link">Academics</Link>
              <span>•</span>
              <Link href="/admissions" className="footer-bottom-link">Admissions</Link>
              <span>•</span>
              <Link href="/gallery" className="footer-bottom-link">Gallery</Link>
              <span>•</span>
              <Link href="/contact" className="footer-bottom-link">Contact</Link>
              <span>•</span>
              <Link href="/admin/login" className="footer-bottom-link">Admin Portal</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
