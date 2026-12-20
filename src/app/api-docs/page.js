"use client";

import React, { useEffect, useState } from "react";
import Script from "next/script";

export default function ApiDocsPage() {
  const [bundleReady, setBundleReady] = useState(false);

  useEffect(() => {
    if (bundleReady && typeof window !== "undefined" && window.SwaggerUIBundle) {
      window.SwaggerUIBundle({
        url: "/api/docs",
        dom_id: "#swagger-ui-root",
        deepLinking: true,
        persistAuthorization: true,
      });
    }
  }, [bundleReady]);

  return (
    <div style={{ minHeight: "100vh", backgroundColor: "#FFFFFF" }}>
      <link
        rel="stylesheet"
        href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css"
      />
      <Script
        src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"
        strategy="afterInteractive"
        onLoad={() => setBundleReady(true)}
      />
      <div
        style={{
          backgroundColor: "#12324A",
          color: "#FFFFFF",
          padding: "1rem 2rem",
          borderBottom: "3px solid #D7B56D",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "0.75rem",
        }}
      >
        <div>
          <h1 style={{ fontSize: "1.25rem", margin: 0, color: "#FFFFFF" }}>
            Al-Qalam Grammar School Portal — OpenAPI / Swagger UI
          </h1>
          <p style={{ margin: "0.2rem 0 0", fontSize: "0.85rem", color: "#D7B56D" }}>
            Interactive REST API specification (OpenAPI 3.0.3)
          </p>
        </div>
        <a
          href="/api/docs"
          target="_blank"
          rel="noreferrer"
          style={{
            color: "#12324A",
            backgroundColor: "#D7B56D",
            padding: "0.45rem 0.9rem",
            borderRadius: "6px",
            fontWeight: 700,
            fontSize: "0.85rem",
            textDecoration: "none",
          }}
        >
          View Raw OpenAPI JSON
        </a>
      </div>
      <div id="swagger-ui-root" style={{ maxWidth: "1280px", margin: "0 auto", padding: "1rem" }} />
    </div>
  );
}
