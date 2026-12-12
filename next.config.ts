import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Pictures are resized by Cloudinary, not by the server. See lib/cloudinaryLoader.ts.
    // This also keeps the site clear of Vercel's own image-optimisation quota.
    loader: "custom",
    loaderFile: "./lib/cloudinaryLoader.ts",
    remotePatterns: [{ protocol: "https", hostname: "res.cloudinary.com" }],
  },
  // The "How to buy" page was removed. Old links and search results for it go to the home page.
  async redirects() {
    return [{ source: "/how-to-buy", destination: "/", permanent: true }];
  },
};

export default nextConfig;
