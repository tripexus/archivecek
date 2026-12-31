import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Barunky Knižní Archív",
    short_name: "Knížní Archív",
    description:
      "Osobní knihovna s 3D poličkami, sériemi, hodnocením a grafy. Vytvořeno s láskou pro Barunku.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0a2116",
    theme_color: "#1b3b29",
    lang: "cs",
    categories: ["books", "lifestyle"],
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
