import fs from 'fs';
import path from 'path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  webpack: (config) => {
    config.parallelism = 1;
    config.plugins.push({
      apply: (compiler) => {
        compiler.hooks.beforeRun.tap('EnsureDirs', () => {
          try {
            const getDirs = (d) => {
              let res = [];
              if (!fs.existsSync(d)) return res;
              for (const f of fs.readdirSync(d)) {
                const full = path.join(d, f);
                if (fs.statSync(full).isDirectory()) {
                  res.push(full);
                  res = res.concat(getDirs(full));
                }
              }
              return res;
            };
            const dirs = getDirs('src/app');
            for (const d of dirs) {
              const rel = path.relative('src/app', d);
              fs.mkdirSync(path.join('.next/server/app', rel), { recursive: true });
              fs.mkdirSync(path.join('.next/types/app', rel), { recursive: true });
              fs.mkdirSync(path.join('.next/static/chunks/app', rel), { recursive: true });
            }
          } catch {}
        });
      }
    });
    return config;
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "X-Frame-Options",
            value: "DENY",
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
