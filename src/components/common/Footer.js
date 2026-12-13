import React from "react";
import Link from "next/link";
import { Icon, SchoolLogo } from "@/components/common/Icons";
import { schoolProfile } from "@/data/schoolData";

export default function Footer() {
  return (
    <footer className="main-footer">
      {/* Decorative Gold & Gradient Top Strip */}
      <div className="footer-top-curve" />

      <div className="container">
        <div className="footer-content">
          {/* Column 1: School Identity & Tagline */}
          <div className="footer-brand-col">
            <SchoolLogo size="default" variant="dark" showText={true} />
            <span className="footer-tagline-pill">
              {schoolProfile.tagline}
            </span>
            <p className="footer-intro">
              Al-Qalam Grammar School Arifwala is dedicated to delivering exemplary academic
              standards, strong character development, and modern facilities to cultivate
              future leaders and responsible citizens.
            </p>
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
                <Link href="/about" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>About School</span>
                </Link>
              </li>
              <li>
                <Link href="/academics" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>Academics & Syllabus</span>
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
                  <span>Admissions Info</span>
                </Link>
              </li>
              <li>
                <Link href="/contact" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>Contact School</span>
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Our Resources */}
          <div>
            <h4 className="footer-col-title">Our Resources</h4>
            <ul className="footer-links-list">
              <li>
                <Link href="/gallery" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>Photo Gallery</span>
                </Link>
              </li>
              <li>
                <Link href="/news-events" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>News & Events</span>
                </Link>
              </li>
              <li>
                <Link href="/about#profile" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>School Profile</span>
                </Link>
              </li>
              <li>
                <Link href="/admissions#faqs" className="footer-link">
                  <Icon name="chevron-right" size={14} color="var(--color-accent)" />
                  <span>Admission FAQs</span>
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

          {/* Column 4: Contact Information */}
          <div>
            <h4 className="footer-col-title">Contact Us</h4>
            <div className="footer-contact-list">
              <div className="footer-contact-item">
                <span className="footer-contact-icon">
                  <Icon name="map-pin" size={18} />
                </span>
                <span>
                  Muhammadi Town, Arifwala Campus<br />
                  District Pakpattan (Sahiwal Division)
                </span>
              </div>

              <div className="footer-contact-item">
                <span className="footer-contact-icon">
                  <Icon name="mail" size={18} />
                </span>
                <span>{schoolProfile.email}</span>
              </div>

              <div className="footer-contact-item">
                <span className="footer-contact-icon">
                  <Icon name="phone" size={18} />
                </span>
                <span>{schoolProfile.phone} / {schoolProfile.alternatePhone}</span>
              </div>

              <div className="footer-contact-item">
                <span className="footer-contact-icon">
                  <Icon name="clock" size={18} />
                </span>
                <span>Summer: 7:30 AM - 1:30 PM<br />Winter: 8:00 AM - 2:00 PM</span>
              </div>

              <div className="footer-socials">
                <a
                  href={schoolProfile.socialLinks.facebook}
                  target="_blank"
                  rel="noreferrer"
                  className="footer-social-btn"
                  title="Facebook"
                >
                  <Icon name="facebook" size={16} />
                </a>
                <a
                  href={schoolProfile.socialLinks.youtube}
                  target="_blank"
                  rel="noreferrer"
                  className="footer-social-btn"
                  title="YouTube"
                >
                  <Icon name="youtube" size={16} />
                </a>
                <Link
                  href="/admin/login"
                  className="footer-social-btn"
                  title="Staff Portal Login"
                >
                  <Icon name="settings" size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Bottom Bar */}
        <div className="footer-bottom-bar">
          <div className="footer-bottom-content">
            <div>
              © 2026 Al-Qalam Grammar School. All Rights Reserved.
            </div>

            <div className="footer-bottom-links">
              <Link href="/" className="footer-bottom-link">Home</Link>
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
