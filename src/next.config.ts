import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  allowedDevOrigins: ["127.0.0.1"],
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
  async redirects() {
    return [
      { source: "/projects", destination: "/#projects", permanent: false },
      {
        source: "/projects/:slug*",
        destination: "/#projects",
        permanent: false,
      },
      { source: "/leadership", destination: "/#community", permanent: false },
      { source: "/events", destination: "/#schedule", permanent: false },
      { source: "/contact", destination: "/#join", permanent: false },
    ];
  },
};

export default nextConfig;
