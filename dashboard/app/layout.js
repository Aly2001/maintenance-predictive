import "./globals.css";
import Nav from "@/components/Nav";
import { MachineProvider } from "@/components/MachineProvider";

export const metadata = {
  title: "Maintenance prédictive",
  description: "Surveillance vibratoire d'une machine tournante (ESP32, Firebase, Next.js)",
  appleWebApp: { capable: true, title: "Maintenance", statusBarStyle: "default" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0f172a",
};

export default function RootLayout({ children }) {
  return (
    <html lang="fr">
      <body className="min-h-screen bg-slate-100 text-slate-800 antialiased">
        <MachineProvider>
          <Nav />
          <main className="mx-auto max-w-5xl px-4 pb-28 pt-5 md:pb-10 md:pt-8">{children}</main>
        </MachineProvider>
      </body>
    </html>
  );
}
