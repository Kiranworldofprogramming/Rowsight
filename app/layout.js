import "./globals.css";
import Footer from "./components/Footer";
import PrefsInit from "./components/PrefsInit";
import RegisterSW from "./components/RegisterSW";

export const metadata = {
  title: "Row by row",
  description: "Open a spreadsheet or data file and read it one row at a time.",
  applicationName: "Row by row",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon-192.png", apple: "/icon-192.png" },
};

export const viewport = { themeColor: "#1f6b4f" };

// Runs before the page paints, so a saved dark/light theme does not flash.
const THEME_SCRIPT = `try{var p=JSON.parse(localStorage.getItem("rbr:prefs")||"{}"),d=document.documentElement;
if(p.theme)d.dataset.theme=p.theme;if(p.font)d.dataset.font=p.font;if(p.density)d.dataset.density=p.density}catch(e){}`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        {children}
        <Footer />
        <PrefsInit />
        <RegisterSW />
      </body>
    </html>
  );
}
