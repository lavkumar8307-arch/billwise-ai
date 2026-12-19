import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,

  // Keep the Gemini SDK on the server only; never bundled into client code.
  serverExternalPackages: ["@google/genai"],

  // Bill photos / PDFs are posted as base64; raise the Server Action body limit.
  // (Vercel route handlers still cap request bodies at ~4.5MB; compress images client-side.)
  experimental: {
    serverActions: {
      bodySizeLimit: "10mb",
    },
  },

  // Allow rear-camera access (getUserMedia) on our own origin only.
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "Permissions-Policy", value: "camera=(self), microphone=()" },
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
        ],
      },
    ];
  },
};

export default nextConfig;