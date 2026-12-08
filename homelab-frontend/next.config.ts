import type { NextConfig } from "next";

/**
 * @type {import('next').NextConfig}
 */
const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "50mb",
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
        port: "",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "cdn-icons-png.flaticon.com",
        port: "",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "img.freepik.com",
        port: "",
        pathname: "**",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "5000",
        pathname: "**",
      },
      {
        protocol: "http",
        hostname: "homelabbd.com",
        port: "",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "homelabbd.com",
        port: "",
        pathname: "**",
      },
      {
        protocol: "http",
        hostname: "172.16.100.64", // dummy IP address
        port: "5000",
        pathname: "**",
      },
      {
        protocol: "http",
        hostname: "192.168.0.5", // dummy IP address
        port: "5000",
        pathname: "**",
      },
      {
        protocol: "http",
        hostname: "103.132.96.114", // dummy IP address
        port: "5000",
        pathname: "**",
      },
    ],
  },
};

export default nextConfig;
