export default function manifest() {
  return {
    name: "Dr. Ehsan Fesahat Educational Platform",
    short_name: "Fesahat",
    start_url: "/fa",
    display: "standalone" as const,
    background_color: "#ffffff",
    theme_color: "#087a78",
    icons: [{ src: "/ef.png", sizes: "any", type: "image/png" }],
  };
}
