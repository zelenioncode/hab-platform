/* eslint-disable @typescript-eslint/no-explicit-any */
import React, { useEffect, useRef, useCallback, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SpeedIcon } from "../Icon";
import { speedOptions } from "@/constants";
import { useMainStore } from "@/store/mainStore";

export default function TimeSpeedButton({
  videoRef,
  className = "", 
}: any) {
  const menuRef = useRef<HTMLDivElement>(null);
  const store = useMainStore();
  
  const [isOpen, setIsOpen] = useState(false);
  
  const playbackRate = store.speedMenu.playbackRate;

  const openSpeedMenu = useCallback(() => setIsOpen(true), []);
  const closeSpeedMenu = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        closeSpeedMenu();
      }
    };

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen, closeSpeedMenu]);

  useEffect(() => {
    const video = videoRef?.current;
    if (!video) return;

    const handleRateChange = () => {
      const currentRate = video.playbackRate;
      if (currentRate !== playbackRate) {
        store.updatePlaybackState({ playbackRate: currentRate });
      }
    };

    video.addEventListener("ratechange", handleRateChange);
    
    // Synchronisation initiale
    if (video.playbackRate !== playbackRate) {
      store.updatePlaybackState({ playbackRate: video.playbackRate });
    }

    return () => video.removeEventListener("ratechange", handleRateChange);
  }, [videoRef, playbackRate, store]);

  const changeSpeed = useCallback((speed: number) => {
    const video = videoRef?.current;
    if (video && video.playbackRate !== speed) {
      video.playbackRate = speed;
      // ✅ Mettre à jour le store après changement
      store.updatePlaybackState({ playbackRate: speed });
    }
  }, [videoRef, store]);

  // Gestion de l'ouverture du menu
  const handleMouseEnter = useCallback(() => {
    if (!isOpen) {
      openSpeedMenu();
    }
  }, [isOpen, openSpeedMenu]);

  // Gestion de la fermeture du menu
  const handleMouseLeave = useCallback(() => {
    closeSpeedMenu();
  }, [closeSpeedMenu]);

  // Fonctions utilitaires pour l'affichage
  const getWidthForAlignment = (alignment: string) => {
    switch (alignment) {
      case "left":
      case "right":
        return "w-[5.75rem]";
      default:
        return "w-[10.5rem]";
    }
  };

  const getMarginForAlignment = (alignment: string) => {
    switch (alignment) {
      case "left":
        return "ml-[1.5rem] mr-auto";
      case "right":
        return "ml-auto mr-[1.5rem]";
      default:
        return "mx-auto";
    }
  };

  const getCirclePositioning = (alignment: string, isActive: boolean) => {
    const baseSize = isActive ? "w-[2rem] h-[2rem]" : "w-[1.25rem] h-[1.25rem]";
    const topOffset = isActive ? "-top-[0.9rem]" : "-top-[0.57rem]";
    
    switch (alignment) {
      case "left":
        return `${topOffset} -left-[0.5rem] ${baseSize}`;
      case "right":
        return `${topOffset} -right-[0.5rem] ${baseSize}`;
      default:
        return `${topOffset} left-1/2 translate-x-[-50%] ${baseSize}`;
    }
  };

  const getTextAlignmentNetflix = (alignment: string) => {
    switch (alignment) {
      case "left":
        return "text-left -ml-[0.65rem] mr-auto";
      case "right":
        return "text-right ml-auto -mr-[0.65rem]";
      default:
        return "text-center mx-auto";
    }
  };

  return (
    <div 
      className={`relative ${className}`} 
      ref={menuRef}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Bouton principal */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.2 }}
        className="relative z-10"
      >
        <SpeedIcon className="w-[3.3em] h-[3.3em]" />
      </motion.button>

      {/* Menu style Netflix */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute bottom-[100%] right-[-7.6rem] transform z-50 will-change-transform"
            style={{
              fontSize: "0.8rem",
              transition: "opacity 200ms",
            }}
            role="menu"
            aria-label="Menu de vitesse de lecture"
          >
            {/* Pont invisible pour éviter que le menu se ferme */}
            <div className="pb-2 w-full">
              <div className="bg-[#262626] rounded-md overflow-hidden">
        
            <div className="p-8" style={{ fontSize: "1.5rem" }}>
              <div className="text-white font-bold text-3xl mb-0 antialiased">
                Vitesse de lecture
              </div>

              <div className="flex">
                {speedOptions.map((option) => {
                  const isActive = Math.abs(playbackRate - option.speed) < 0.01; // Comparaison flottante

                  return (
                    <button
                      key={option.speed}
                      onClick={() => changeSpeed(option.speed)}
                      className="pt-[2.5rem] cursor-pointer"
                      aria-pressed={isActive}
                    >
                      <div
                        className={`
                          border-t border-[#979797]
                          pt-[1.5rem] 
                          relative
                          ${getWidthForAlignment(option.alignment)}
                          ${getMarginForAlignment(option.alignment)}
                        `}
                      >
                        <div
                          className={`absolute ${getCirclePositioning(
                            option.alignment,
                            isActive
                          )}`}
                        >
                          {isActive ? (
                            <div className="w-[2rem] h-[2rem] border-white border bg-[#262626] rounded-full flex items-center justify-center">
                              <div className="w-[1rem] h-[1rem] bg-[#ffffff] rounded-full"></div>
                            </div>
                          ) : (
                            <div className="w-[1.25rem] h-[1.25rem] bg-[#d8d8d8] rounded-full"></div>
                          )}
                        </div>

                        <div
                          className={`
                            text-[1.6rem]
                            leading-[3rem]
                            ${getTextAlignmentNetflix(option.alignment)}
                            ${
                              isActive
                                ? "text-white font-bold"
                                : "text-[#e6e6e6] font-normal"
                            }
                          `}
                        >
                          {option.label}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}