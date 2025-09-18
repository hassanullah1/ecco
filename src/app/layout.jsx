import { UserProvider } from "../context/UserContext";
import { LanguageProvider } from "../context/LanguageContext";
import LayoutContent from "../components/LayoutContent"; // client component
import "./font.css";
import "./globals.scss";

export const metadata = {
  title: "Digital Market Place NEXT Js Template",
  description:
    "DpMarket – Digital Products Marketplace NEXT JS Template – A versatile and meticulously designed set of templates.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body suppressHydrationWarning={true}>
        <UserProvider>
          <LanguageProvider>
            <LayoutContent>{children}</LayoutContent>
          </LanguageProvider>
        </UserProvider>
      </body>
    </html>
  );
}
