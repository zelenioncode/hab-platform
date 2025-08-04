import {
  Inter,
  Krona_One,
  Play,
  Playfair_Display,
} from "next/font/google";

import localFont from "next/font/local";


export const sfPro = localFont({
  src: [
    {
      path: "./fonts/SF-Pro/SFPRODISPLAYLIGHTITALIC.woff2",
      weight: "200",
      style: "normal",
    },
    {
      path: "./fonts/SF-Pro/SFPRODISPLAYTHINITALIC.woff2",
      weight: "200",
      style: "italic",
    },
    {
      path: "./fonts/SF-Pro/SFPRODISPLAYLIGHTITALIC.woff2",
      weight: "300",
      style: "italic",
    },
    {
      path: "./fonts/SF-Pro/SFPRODISPLAYREGULAR.woff2",
      weight: "400",
      style: "normal",
    },
    {
      path: "./fonts/SF-Pro/SFPRODISPLAYREGULARITALIC.woff2",
      weight: "400",
      style: "italic",
    },
    {
      path: "./fonts/SF-Pro/SFPRODISPLAYMEDIUM.woff2",
      weight: "500",
      style: "normal",
    },
    {
      path: "./fonts/SF-Pro/SFPRODISPLAYSEMIBOLD.woff2",
      weight: "600",
      style: "normal",
    },
    {
      path: "./fonts/SF-Pro/SFPRODISPLAYBOLD.woff2",
      weight: "700",
      style: "normal",
    },
    {
      path: "./fonts/SF-Pro/SFPRODISPLAYHEAVYITALIC.woff2",
      weight: "800",
      style: "italic",
    },
    {
      path: "./fonts/SF-Pro/SFPRODISPLAYBLACKITALIC.woff2",
      weight: "900",
      style: "italic",
    },
  ],
  variable: "--font-sfpro",
  preload: true,
  display: "swap",
  adjustFontFallback: "Arial",
  fallback: [
    'system-ui',
    '-apple-system',
    'BlinkMacSystemFont',
    'Segoe UI'
  ],
});

export const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  preload: true,
  variable: "--font-inter",
  weight: ["400", "500", "600"], // Spécifiez uniquement les poids nécessaires
  fallback: ['system-ui', 'arial'],
  adjustFontFallback: true,
});

export const play = Play({
  subsets: ["latin"],
  display: "swap",
  preload: true,
  variable: "--font-play",
  weight: ["400", "700"], // Spécifiez uniquement les poids nécessaires
});

export const playFairDisplay = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  preload: true,
  variable: "--font-playfair",
  weight: ["400", "500", "600"], // Spécifiez uniquement les poids nécessaires
  adjustFontFallback: true,
});

export const kronaone = Krona_One({
  subsets: ["latin"],
  weight: ["400"],
  display: "swap",
  preload: true,
  variable: "--font-kronaone",
  adjustFontFallback: true,
});


