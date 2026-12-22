import SmoothScroll from "@/components/SmoothScroll";
import type { Metadata, Viewport } from "next";
import { Mona_Sans } from "next/font/google";
import "./globals.css";

const mona = Mona_Sans({ variable: "--font-mona", subsets: ["latin"], axes: ["wdth"], display: "swap" });

const title = "Umesha Abeywickrama, web and mobile developer";
const description =
  "Umesha Shehani Abeywickrama is a web and mobile developer in Matara, Sri Lanka, building point of sale, e-commerce and mobile applications.";

export const metadata: Metadata = {
  title,
  description,
  authors: [{ name: "Umesha Shehani Abeywickrama" }],
  openGraph: { title, description, type: "website", locale: "en_US" },
};

export const viewport: Viewport = { themeColor: "#dfe5ef" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={mona.variable}>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <SmoothScroll />
        {children}
      </body>
    </html>
  );
}
