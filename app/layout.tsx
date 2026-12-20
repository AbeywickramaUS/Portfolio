import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import ThemeProvider from "@/components/ThemeProvider";
import "./globals.css";
import "./experience-scene.css";
import "./skills-scene.css";
import "./work-scene.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Umesha Shehani Abeywickrama | Software Developer",
  description:
    "Portfolio of Umesha Shehani Abeywickrama, an Information Technology undergraduate and software developer based in Matara, Sri Lanka.",
  keywords: [
    "Umesha Shehani Abeywickrama",
    "Full-Stack Developer",
    "SLIIT",
    "React",
    "Flutter",
    "MERN",
    "Portfolio",
    "Sri Lanka",
    "Information Technology Undergraduate",
  ],
  authors: [{ name: "Umesha Shehani Abeywickrama" }],
  openGraph: {
    title: "Umesha Shehani Abeywickrama | Software Developer",
    description:
      "Information Technology undergraduate and software developer based in Matara, Sri Lanka. Building useful web and mobile applications.",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Umesha Shehani Abeywickrama | Portfolio",
    description:
      "Full-stack developer, mobile app builder, and AI product designer.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

// Inline script to apply saved theme before first paint — prevents flash
const themeScript = `(function(){try{var t=localStorage.getItem('portfolio-theme');if(t==='light'||t==='dark'){document.documentElement.setAttribute('data-theme',t)}else{document.documentElement.setAttribute('data-theme','dark')}}catch(e){}})()`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-full flex flex-col font-sans">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}

