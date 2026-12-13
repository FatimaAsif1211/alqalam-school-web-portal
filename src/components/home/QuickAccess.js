import React from "react";
import Link from "next/link";
import { Icon } from "@/components/common/Icons";
import { quickAccessItems } from "@/data/schoolData";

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
          {quickAccessItems.map((item) => (
            <Link key={item.id} href={item.link} className="quick-access-item">
              <span className="quick-access-icon">
                <Icon name={item.icon} size={28} />
              </span>
              <span className="quick-access-label">{item.label}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
