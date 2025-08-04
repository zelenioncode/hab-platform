import { inter, kronaone, play, playFairDisplay, sfPro } from "@/app/fonts";
import "../../globals.css";
import NavbarSpecifique from "@/components/page/tech/navbar-specifique";
import { Suspense } from "react";

type Props = {
  children: React.ReactNode;
};

export default async function RootLayout({ children }: Props) {
  

  return (
    <html lang="fr" >
      <head>
        {/* 🚀 Optimisations SSG */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link rel="dns-prefetch" href={process.env.NEXT_PUBLIC_PAYLOAD_URL} />
      </head>
      <body
        className={`${sfPro.variable} ${inter.variable} ${kronaone.variable} ${playFairDisplay.variable} ${play.variable} antialiased`}
      >
        {/* 🎯 Navbar avec le variant optimisé */}
        <Suspense fallback={<div className="h-16 bg-transparent animate-pulse" />}>
          <NavbarSpecifique />
        </Suspense>

        <main>
          {children}
        </main>
      </body>
    </html>
  );
}