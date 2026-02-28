import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "lh3.googleusercontent.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "avatars.githubusercontent.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "media.geeksforgeeks.org",
        pathname: "**",
      },
    ],
  },
  webpack(config) {
    const fileLoaderRule = config.module.rules.find((rule: any) =>
      rule.test?.test?.(".svg")
    );

    config.module.rules.push(
      {
        ...fileLoaderRule,
        test: /\.svg$/i,
        resourceQuery: /url/,
      },
      {
        test: /\.svg$/i,
        issuer: (fileLoaderRule as any).issuer,
        resourceQuery: {
          not: [...((fileLoaderRule as any).resourceQuery?.not || []), /url/],
        },
        use: ["@svgr/webpack"],
      }
    );

    (fileLoaderRule as any).exclude = /\.svg$/i;

    return config;
  },
};

export default nextConfig;
