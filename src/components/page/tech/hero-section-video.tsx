"use client";

import React, { useState, useRef, useEffect } from "react";
import Image from "next/image";

interface HeroSectionVideoProps {
  /**
   * URL de l'image de preview qui s'affiche en premier
   */
  previewUrl: string;
  /**
   * URL de la vidéo à lancer en arrière-plan
   */
  videoSrc: string;
  /**
   * Texte alternatif pour l'image et la vidéo
   */
  alt: string;
  /**
   * Classes CSS additionnelles
   */
  className?: string;
  /**
   * Délai avant de commencer à charger la vidéo (en ms)
   * Par défaut 2000ms pour laisser le temps à la page de se charger
   */
  loadDelay?: number;
}

export default function HeroSectionVideo({
  previewUrl,
  videoSrc,
  alt,
  className = "",
  loadDelay = 3000,
}: HeroSectionVideoProps) {
  // État pour gérer l'affichage de la vidéo
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);
  const [shouldLoadVideo, setShouldLoadVideo] = useState(false);
  
  // Référence pour l'élément vidéo
  const videoRef = useRef<HTMLVideoElement>(null);

  // Démarre le chargement de la vidéo après un délai
  useEffect(() => {
    const timer = setTimeout(() => {
      setShouldLoadVideo(true);
    }, loadDelay);

    return () => clearTimeout(timer);
  }, [loadDelay]);

  // Gère le chargement de la vidéo
  const handleVideoCanPlay = () => {
    // Petite pause avant de lancer la vidéo pour une transition smooth
    setTimeout(() => {
      if (videoRef.current) {
        videoRef.current.play().catch((error) => {
          console.log("Erreur lors du lancement de la vidéo:", error);
        });
      }
    }, 500);
  };

  // Gère le démarrage de la vidéo
  const handleVideoPlay = () => {
    setIsVideoPlaying(true);
  };

  // Gère les erreurs de chargement de vidéo
  const handleVideoError = () => {
    console.log("Erreur de chargement de la vidéo, on garde l'image");
  };

  return (
    <div className={`relative w-full  overflow-hidden ${className}`}>
      {/* Image de preview - toujours présente en arrière-plan */}
      <div
        className={`absolute inset-0 transition-opacity duration-1000 ${
          isVideoPlaying ? "opacity-0" : "opacity-100"
        }`}
      >
        <Image
          src={previewUrl}
          alt={alt}
          width={1980}
          height={1980}
          quality={100}
          priority
          className="w-full h-full object-cover object-center"
        />
      </div>

      {/* Vidéo - se charge et s'affiche quand prête */}
      {shouldLoadVideo && (
        <div
          className={`absolute inset-0 transition-opacity duration-1000 ${
            isVideoPlaying ? "opacity-100" : "opacity-0"
          }`}
        >
          <video
            ref={videoRef}
            className="aspect-video h-full w-full object-cover object-center"
            muted
            loop
            playsInline
            preload="metadata"
            onCanPlay={handleVideoCanPlay}
            onPlay={handleVideoPlay}
            onError={handleVideoError}
          >
            <source src={videoSrc} type="video/mp4" />
            {/* Fallback si la vidéo ne peut pas être lue */}
            Votre navigateur ne supporte pas la lecture de vidéos.
          </video>
        </div>
      )}


    </div>
  );
}