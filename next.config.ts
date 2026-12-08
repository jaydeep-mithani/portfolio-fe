import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  images: {
    domains: ["res.cloudinary.com"],
  },
  // The case file lived at /verify before it became the front page. The redirect isn't permanent,
  // because browsers remember permanent ones even if the two designs ever swap back.
  async redirects() {
    return [{ source: "/verify", destination: "/", permanent: false }];
  },
};

export default nextConfig;
