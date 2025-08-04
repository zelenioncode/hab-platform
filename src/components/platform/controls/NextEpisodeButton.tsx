import { NextEpisodeIcon, PlayIcon } from "../Icon";
import { motion, AnimatePresence } from "framer-motion";
import SafeImage from "../editeur/SafeImage";
import Link from "next/link";
import { useMainStore } from "@/store/mainStore";
import { useState } from "react";

export default function NextEpisodeButton() {
  const store = useMainStore();
  const [isVisible, setIsVisible] = useState(false);

  // ✅ Accès sécurisé au nextEpisode
  const nextEpisode = store.navigation.nextEpisode;
  const episode = nextEpisode?.episode;

  const showNextEpisodePreview = () => {
    setIsVisible(true);
  };

  const hideNextEpisodePreview = () => {
    setIsVisible(false);
  };

  // ✅ Vérification plus robuste
  if (!nextEpisode || !episode) {
    return null;
  }

  return (
    <div className="relative">
      {/* Bouton principal */}
      <motion.button
        onMouseEnter={showNextEpisodePreview}
        onMouseLeave={hideNextEpisodePreview}
        whileHover={{ scale: 1.05 }}
        transition={{ duration: 0.2 }}
        className="relative z-10"
      >
        <NextEpisodeIcon className="w-[3.3em]" />
      </motion.button>

      {/* Menu qui s'affiche au survol */}
      <AnimatePresence>
        {isVisible && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onMouseEnter={showNextEpisodePreview}
            onMouseLeave={hideNextEpisodePreview}
            className="absolute bottom-full left-1/2 transform -translate-x-1/2 z-20 cursor-pointer"
          >
            {/* Pont invisible pour éviter que le menu se ferme */}
            <div className="pb-2 w-full">
              <div className="bg-[#0f0f0f] backdrop-blur-sm rounded-lg min-w-[700px] min-h-[275px]">
                <Link
                  href={`${episode.id}`}
                  className="w-full h-full"
                >
                  <div className="px-8 py-5 bg-[#262626]">
                    <h2 className="text-white text-3xl font-bold">Ép. suivant</h2>
                  </div>

                  <div className="flex gap-x-8 items-start justify-start p-8 group/epnext">
                    <div className="relative aspect-video w-full max-w-[250px]">
                      <SafeImage
                        src={episode.thumbnail}
                        alt={episode.title}
                        fill
                        className="aspect-video object-cover object-center"
                      />
                      <div className="absolute top-1/2 left-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 bg-black/50 group-hover/epnext:bg-black/70 group-hover/epnext:scale-110 transition-all duration-300 flex items-center justify-center z-10 w-[70px] h-[70px] rounded-full">
                        <PlayIcon className="w-12 h-12 text-white mt-1" />
                      </div>
                    </div>

                    <div className="flex flex-col gap-1.5 items-start justify-start w-full max-w-[350px]">
                      <h2 className="text-white text-xl font-bold flex gap-2 items-baseline">
                        <span className="text-white text-xl">
                          {episode.number}
                        </span>
                        {episode.title}
                      </h2>
                      <p className="text-white text-lg font-medium leading-[1.3] tracking-wide">
                        {episode.synopsis}
                      </p>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}