import type { MetadataRoute } from "next"
import { siteConfig } from "@/lib/site-config"

/** Permite instalar o No Trecho na tela inicial, com ícone e nome próprios. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteConfig.name,
    short_name: siteConfig.shortName,
    description: siteConfig.description,
    lang: siteConfig.locale,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1d5fe0",
    icons: [
      { src: "/branding/no-trecho-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/branding/no-trecho-icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/branding/no-trecho-icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  }
}
