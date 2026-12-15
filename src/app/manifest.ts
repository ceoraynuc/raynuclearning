import type { MetadataRoute } from "next";

/** Lets phones and computers install Raynuc Learning from the browser, with the sage r logo. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Raynuc Learning",
    short_name: "Raynuc",
    description: "Entry-test prep with Raynuc, your study partner.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#f3f4ef",
    theme_color: "#2d6b5b",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
