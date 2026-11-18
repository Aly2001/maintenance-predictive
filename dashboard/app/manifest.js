// Permet d'installer le site sur l'écran d'accueil du téléphone
export default function manifest() {
  return {
    name: "Maintenance prédictive",
    short_name: "Maintenance",
    description: "Surveillance vibratoire d'une machine tournante",
    start_url: "/",
    display: "standalone",
    background_color: "#f1f5f9",
    theme_color: "#0f172a",
    lang: "fr",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
