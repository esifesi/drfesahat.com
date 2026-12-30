import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Dr. Ehsan Fesahat Educational Platform",
    short_name: "Fesahat",
    start_url: "/fa",
    scope: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#087a78",
    icons: [
      { src: "/ef-icons/app-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/ef-icons/app-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/ef-icons/safe-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
