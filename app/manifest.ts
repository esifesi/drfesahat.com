export default function manifest() {
  return {
    name: "Dr. Ehsan Fesahat Educational Platform",
    short_name: "Fesahat",
    start_url: "/fa",
    display: "standalone" as const,
    background_color: "#ffffff",
    theme_color: "#184ee6",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
