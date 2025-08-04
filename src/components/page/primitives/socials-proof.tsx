import React from "react";
import {
  TrustpilotSVGLogo,
  GoogleSVGLogo,
  GoogleLStarsLogo,
  TrustpilotStarsLogo,
} from "@/lib/svg-logo";  
import { cn } from "@/lib/utils"; // Supposant que vous utilisez clsx/class-variant-authority via cette fonction

export type SocialsProofProps = {
  type: "trustpilot" | "google";
  model: "note" | "avis" | "note-avis" | "avis-centrale";
  dark?: boolean;
  className?: string;
  // Ajoutons quelques props optionnelles pour les données
  rating?: number; // ex: 4.8
  reviewCount?: number; // ex: 154
};

export const SocialsProof = ({
  type,
  model,
  dark = false,
  className,
  rating = 4.8,
  reviewCount = 154,
}: SocialsProofProps) => {
  const color = dark ? "white" : "black";

  const StarsElement = () => {
    switch (type) {
      case "trustpilot":
        return <TrustpilotStarsLogo color={color} className="h-4 sm:h-5 w-auto" />;
      case "google":
        return <GoogleLStarsLogo color={color} className="h-4 sm:h-5  w-auto" />;
      default:
        return null;
    }
  };

  const LogoElement = () => {
    switch (type) {
      case "trustpilot":
        return <TrustpilotSVGLogo color={color} className="h-6 sm:h-7 w-auto" />;
      case "google":
        return <GoogleSVGLogo color={color} className="h-6 sm:h-7 w-auto" />;
      default:
        return null;
    }
  };


  // Rendu en fonction du modèle choisi
  const renderContent = () => {
    switch (model) {
      case "note":
        return (
          <div className={cn("flex items-center gap-1", className)}>
            <div className="flex items-center gap-0.5 sm:gap-1 flex-shrink-0">
              {Array.from({ length: 5 }).map((_, index) => (
                <StarsElement key={index} />
              ))}
            </div>
            <span
              className={`text-xs sm:text-sm font-medium text-${dark ? "white" : "black"} ml-1 flex-shrink-0`}
            >
              <span className="font-bold">{rating}</span> sur 5
            </span>
            <LogoElement />
          </div>
        );

      case "avis":
        return (
          <div className={cn("flex items-center gap-1", className)}>
            <div className="flex items-center sm:gap-0.5 flex-shrink-0">
              {Array.from({ length: 5 }).map((_, index) => (
                <StarsElement key={index} />
              ))}
            </div>
            <span
              className={`text-sm sm:text-base  font-medium text-${dark ? "white" : "black"} flex-shrink-0`}
            >
              <span className="font-bold">{reviewCount}</span> avis sur
            </span>
            <LogoElement />
          </div>
        );

      case "note-avis":
        return (
          <div className={cn("flex items-center gap-1 sm:gap-1.5", className)}>
           
            <div className="flex items-center gap-0.5 sm:gap-0.5 flex-shrink-0">
              {Array.from({ length: 5 }).map((_, index) => (
                <StarsElement key={index} />
              ))}
            </div>
            <span
              className={`text-xs sm:text-sm font-medium text-${dark ? "white" : "black"} flex-shrink-0`}
            >
              <span className="font-bold">{reviewCount}</span>{" "} avis  <span
              className={`text-xs sm:text-sm  font-bold text-${dark ? "white" : "black"} flex-shrink-0`}
            >
              5/5
            </span> sur
            </span>
            <LogoElement />
          </div>
        );

      case "avis-centrale":
        return (
          <div className={cn("flex flex-col items-center", className)}>
            <div className="flex items-center gap-1">
              <span
                className={`text-sm sm:text-base font-medium text-${
                  dark ? "white" : "black"
                }`}
              >
                + de <span className="font-bold">{reviewCount}</span> Avis Cinq Étoiles sur
              </span>
              <LogoElement />
              <span
                className={`text-sm sm:text-base font-medium text-${
                  dark ? "white" : "black"
                }`}
              >
                !
              </span>
            </div>
            {type === "google" && (
              <div className="mt-2">
                <div className="flex items-center sm:gap-0.5">
                  {Array.from({ length: 5 }).map((_, index) => (
                    <GoogleLStarsLogo key={index} color={color} className="h-5 sm:h-7 w-auto" />
                  ))}
                </div>
              </div>
            )}
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={cn("social-proof font-sfpro", dark ? "dark" : "", className)}>
      {renderContent()}
    </div>
  );
};
