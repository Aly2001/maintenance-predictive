// Permet d'installer le site sur l'écran d'accueil du téléphone
export default function manifest() {
  return {
    name: "Maintenance prédictive",
    short_name: "Maintenance",
    description: "Surveillance vibratoire d'une machine tournante",
    start_url: "/",
    display: "standalone",
    background_color: "#dfe2de",
    theme_color: "#1c2a39",
    lang: "fr",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
