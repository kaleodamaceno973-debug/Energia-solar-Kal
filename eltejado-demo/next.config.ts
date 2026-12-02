import type { NextConfig } from "next";

const supabaseHost = (() => {
  try {
    return new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "").hostname;
  } catch {
    return undefined;
  }
})();

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(self)" },
];

const nextConfig: NextConfig = {
  // El repositorio tiene otro package-lock en la carpeta superior: fijamos la raíz del proyecto.
  turbopack: {
    root: process.cwd(),
    rules: { "*.css": { loaders: ["@tailwindcss/turbopack"], as: "*.css" } },
  },
  outputFileTracingRoot: process.cwd(),
  // Modo vitrina: el catálogo se lee de este archivo en el servidor.
  outputFileTracingIncludes: { "/**": ["./data/showcase.json"] },
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Solo para entornos sin DNS externo (sandbox de pruebas). En Vercel no se usa.
    unoptimized: process.env.NEXT_IMAGE_UNOPTIMIZED === "1",
    formats: ["image/avif", "image/webp"],
    qualities: [75, 90],
    remotePatterns: [
      { protocol: "https", hostname: "eltejadosolar.com", pathname: "/wp-content/uploads/**" },
      { protocol: "https", hostname: "www.eltejadosolar.com", pathname: "/wp-content/uploads/**" },
      ...(supabaseHost
        ? [
            { protocol: "https" as const, hostname: supabaseHost, pathname: "/storage/v1/object/public/**" },
            { protocol: "http" as const, hostname: supabaseHost, pathname: "/storage/v1/object/public/**" },
          ]
        : []),
    ],
    // En local, Supabase vive en 127.0.0.1: Next 16 bloquea IPs privadas salvo que se permita.
    dangerouslyAllowLocalIP: process.env.NODE_ENV !== "production",
  },
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
};

export default nextConfig;
