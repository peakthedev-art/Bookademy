import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: ["bcrypt", "nodemailer"],
  devIndicators: false,
};

export default nextConfig;
