import "./globals.css";
import { Barlow, Barlow_Condensed } from "next/font/google";
import Nav from "@/components/Nav";
import { MachineProvider } from "@/components/MachineProvider";

const barlow = Barlow({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-barlow" });
const barlowCondensed = Barlow_Condensed({ subsets: ["latin"], weight: ["500", "600"], variable: "--font-barlow-condensed" });

export const metadata = {
  title: "Maintenance prédictive",
  description: "Surveillance vibratoire d'une machine tournante (ESP32, Firebase, Next.js)",
  appleWebApp: { capable: true, title: "Maintenance", statusBarStyle: "black-translucent" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#1c2a39",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr" className={`${barlow.variable} ${barlowCondensed.variable}`}>
      <body className="min-h-screen bg-beton font-sans text-encre antialiased">
        <MachineProvider>
          <Nav />
          <main className="pb-24 md:pb-12">{children}</main>
        </MachineProvider>
      </body>
    </html>
  );
}
