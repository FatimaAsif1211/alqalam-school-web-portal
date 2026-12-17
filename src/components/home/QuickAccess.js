import React from "react";
import Link from "next/link";
import { Icon } from "@/components/common/Icons";

const QUICK_ACCESS_ITEMS = [
  { id: "profile", label: "School Profile", link: "/school-profile", icon: "book" },
  { id: "academics", label: "Academics", link: "/academics", icon: "graduation" },
  { id: "admissions", label: "Admissions", link: "/admissions", icon: "users" },
  { id: "announcements", label: "Announcements", link: "/announcements", icon: "megaphone" },
  { id: "events", label: "Events", link: "/events", icon: "calendar" },
  { id: "gallery", label: "Gallery", link: "/gallery", icon: "image" },
  { id: "contact", label: "Contact Us", link: "/contact", icon: "phone" },
];

export default function QuickAccess() {
  return (
    <div className="container quick-access-wrapper">
      <div className="quick-access-card">
        <div className="quick-access-heading">
          <span className="quick-access-title">Quick</span>
          <span className="quick-access-title" style={{ color: "var(--color-secondary)" }}>
            Access
          </span>
        </div>

        <div className="quick-access-grid">
          {QUICK_ACCESS_ITEMS.map((item) => (
            <Link key={item.id} href={item.link} className="quick-access-item">
              <span className="quick-access-icon">
                <Icon name={item.icon} size={26} />
              </span>
              <span className="quick-access-label">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
