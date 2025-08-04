"use client";

import { EpisodesIcon } from "../Icon";
import { motion, AnimatePresence } from "framer-motion";
import SafeImage from "../editeur/SafeImage";
import { ArrowLeftIcon, ArrowRightIcon, CheckIcon } from 'lucide-react';
import { ANIMATION_CONFIG, STYLES } from "@/constants";
import Link from "next/link";
import { useCallback, useState } from "react";
import { useMainStore, calculateEpisodeProgress } from "@/store/mainStore";
import { Episode, Season } from "@/types";

export default function MenuSaisonChapterButton() {
  const store = useMainStore();
  const data = store.data;
  const seasonsMenu = store.seasonsMenu;
  const currentEpisode = store.getCurrentEpisode();
  const selectedSeason = store.getSelectedSeason();

  // ✅ État local pour l'ouverture du menu
  const [isOpen, setIsOpen] = useState(false);
  // État pour savoir si on ouvre directement sur les épisodes (sans animation)
  const [openDirectlyOnEpisodes, setOpenDirectlyOnEpisodes] = useState(false);

  // Gestion de l'ouverture du menu - vue adaptée selon l'épisode actuel
  const handleMouseEnter = useCallback(() => {
    if (!isOpen) {
      if (currentEpisode) {
        // Si un épisode est en cours, ouvrir directement sur les épisodes
        setOpenDirectlyOnEpisodes(true);
        store.selectSeason(currentEpisode.seasonIndex);
        store.selectEpisode(currentEpisode.episodeIndex);
      } else {
        // Sinon, ouvrir sur la vue des saisons
        setOpenDirectlyOnEpisodes(false);
        store.returnToSeasons();
      }
      setIsOpen(true);
    }
  }, [isOpen, currentEpisode, store]);

  const handleMouseLeave = useCallback(() => {
    setIsOpen(false);
    setOpenDirectlyOnEpisodes(false);
  }, []);

  // Navigation vers une saison (AVEC animation slide vers les épisodes)
  const handleSaisonSelect = useCallback((seasonIndex: number) => {
    setOpenDirectlyOnEpisodes(false);
    store.selectSeason(seasonIndex);
  }, [store]);

  // Retour à la liste des saisons (AVEC animation slide de retour)
  const handleReturnToSeasons = useCallback(() => {
    setOpenDirectlyOnEpisodes(false);
    store.returnToSeasons();
  }, [store]);

  // Sélection d'un épisode (SANS fermeture du menu)
  const handleEpisodeSelect = useCallback((episodeIndex: number) => {
    if (seasonsMenu.selectedSeasonIndex !== null) {
      store.selectEpisode(episodeIndex);
    }
  }, [seasonsMenu.selectedSeasonIndex, store]);

  if (!data) return null;

  // Animation slide UNIQUEMENT lors des transitions manuelles (pas à l'ouverture directe)
  const isInSeasonView = seasonsMenu.selectedSeasonIndex !== null && 
                        seasonsMenu.selectedSeasonIndex >= 0 &&
                        seasonsMenu.viewMode === 'chapters';

  return (
    <div 
      className="relative"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <motion.button
        whileHover={{ scale: 1.05 }}
        transition={ANIMATION_CONFIG.menuTransition}
        className="relative z-10"
      >
        <EpisodesIcon className="w-[3.3em]" />
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={ANIMATION_CONFIG.menuTransition}
            className="absolute bottom-full transform left-[calc(50%-480px)] z-20"
          >
            {/* Pont invisible pour éviter que le menu se ferme */}
            <div className="pb-2 w-full">
              <div className={`${STYLES.menuBackground} backdrop-blur-sm rounded-lg min-w-[750px] max-h-[660px] min-h-[660px]`}>
                <div className="relative overflow-hidden min-w-[750px] max-h-[660px] min-h-[660px]">
                  <motion.div
                    className="flex"
                    initial={{ 
                      x: openDirectlyOnEpisodes && isInSeasonView ? -750 : 0 
                    }}
                    animate={{ 
                      x: isInSeasonView ? -750 : 0 
                    }}
                    transition={openDirectlyOnEpisodes ? { duration: 0 } : ANIMATION_CONFIG.slideTransition}
                  >
                    {/* Vue des saisons */}
                    <div className="min-w-[750px] flex-shrink-0">
                      <AllSaisonBlock 
                        formationTitle={data.title}
                        seasons={data.seasons}
                        currentSeasonIndex={currentEpisode?.seasonIndex || 0}
                        onSaisonSelect={handleSaisonSelect} 
                      />
                    </div>
                    
                    {/* Vue des épisodes */}
                    <div className="min-w-[750px] flex-shrink-0">
                      {selectedSeason && (
                        <SaisonBlock 
                          season={selectedSeason}
                          seasonIndex={seasonsMenu.selectedSeasonIndex!}
                          selectedEpisodeIndex={seasonsMenu.selectedEpisodeIndex}
                          currentEpisodeId={currentEpisode?.episode.id}
                          onEpisodeSelect={handleEpisodeSelect}
                          onSaisonReturn={handleReturnToSeasons}
                        />
                      )}
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AllSaisonBlock({ 
  formationTitle,
  seasons,
  currentSeasonIndex,
  onSaisonSelect,
}: { 
  formationTitle: string;
  seasons: Season[];
  currentSeasonIndex: number;
  onSaisonSelect: (seasonIndex: number) => void;
}) {
  return (
    <div className={STYLES.menuBackground}>
      <div className="flex items-center justify-start px-5 py-4">
        <h2 className={`${STYLES.textWhite} text-2xl font-bold`}>{formationTitle}</h2>
      </div>
      <div className="flex flex-col gap-y-0 w-full">
        {seasons.map((season, index) => {
          const isSelected = currentSeasonIndex === index;
          const buttonClasses = `flex items-center justify-start py-4 px-4 ${STYLES.hoverBackground} group/saison ${
            isSelected ? `${STYLES.focusBorder}` : `${STYLES.menuBackground} ${STYLES.transparentBorder}`
          } w-full`;
          
          return (
            <div key={season.id}>
              <button 
                className={buttonClasses} 
                onClick={() => onSaisonSelect(index)}
              >
                {isSelected ? (
                  <CheckIcon className="w-6 h-6 mr-4" />
                ) : (
                  <div className="w-6 h-6 mr-4" />
                )}
                <div className="flex-1 text-left">
                  <h3 className={`${STYLES.textWhite} text-xl font-bold`}>{season.title}</h3>
           
                </div>
                <ArrowRightIcon className="w-6 h-6 ml-auto transition-transform duration-300 opacity-0 group-hover/saison:opacity-100" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SaisonBlock({ 
  season,
  seasonIndex,
  selectedEpisodeIndex,
  currentEpisodeId,
  onEpisodeSelect,
  onSaisonReturn,
}: { 
  season: Season;
  seasonIndex: number;
  selectedEpisodeIndex: number | null;
  currentEpisodeId?: string;
  onEpisodeSelect: (episodeIndex: number) => void;
  onSaisonReturn: () => void;
}) {
  return (
    <div className={STYLES.menuBackground}>
      <button 
        className={`flex items-center justify-start px-5 py-4 w-full ${STYLES.transparentBorder} focus:border-white`} 
        onClick={onSaisonReturn}
      >
        <ArrowLeftIcon className="w-7 h-7 mr-4" />
        <div className="flex-1 text-left">
          <h2 className={`${STYLES.textWhite} text-2xl font-bold`}>{season.title}</h2>
     
        </div>
      </button>

      <div className="flex flex-col overflow-y-auto max-h-[calc(660px-70px)] w-full max-w-[750px]">
        {season.episodes.map((episode, episodeIndex) => (
          <EpisodeBlock
            key={episode.id}
            episode={episode}
            episodeIndex={episodeIndex}
            seasonIndex={seasonIndex}
            isSelected={selectedEpisodeIndex === episodeIndex}
            isCurrentlyPlaying={currentEpisodeId === episode.id}
            onSelect={() => onEpisodeSelect(episodeIndex)}
          />
        ))}
      </div>
    </div>
  );
}

function EpisodeBlock({ 
  episode,
  episodeIndex,
  seasonIndex,
  isSelected,
  isCurrentlyPlaying,
  onSelect,
}: { 
  episode: Episode;
  episodeIndex: number;
  seasonIndex: number;
  isSelected: boolean;
  isCurrentlyPlaying: boolean;
  onSelect: () => void;
}) {
  const backgroundClass = isSelected ? STYLES.darkBackground : STYLES.menuBackground;

  const EpisodeContent = () => (
    <div className="space-y-4" id={seasonIndex.toString() + episodeIndex.toString()}>
      <div className="flex gap-x-4 items-center justify-between">
        <h2 className={`${STYLES.textWhite} text-xl leading-normal font-bold`}>
          {episode.number}. {episode.title}
        </h2>
        <EpisodeTimeline progress={episode.progress} duration={episode.duration} />
      </div>
      <div className="flex items-start justify-start gap-x-8">
        <div className="relative aspect-video w-full max-w-[250px]">
          <SafeImage 
            src={episode.thumbnail} 
            alt={episode.title} 
            fill 
            className="aspect-video object-cover object-center w-full h-full" 
          />
        </div>
        <div className="flex-1">
          <p className={`${STYLES.textWhite} text-lg font-medium leading-[1.3] tracking-wide`}>
            {episode.synopsis}
          </p>
    
        </div>
      </div>
    </div>
  );

  const CollapsedEpisode = () => (
    <div className="flex gap-x-4 items-center justify-between">
      <div className="flex-1">
        <h2 className={`${STYLES.textWhite} text-xl font-bold`}>
          {episode.number}. {episode.title}
        </h2>

      </div>
      <EpisodeTimeline progress={episode.progress} duration={episode.duration} />
    </div>
  );

  if (isSelected) {
    const content = <EpisodeContent />;
    
    if (isCurrentlyPlaying) {
      return (
        <div id={episode.id} className={`${backgroundClass} p-8`}>
          {content}
        </div>
      );
    }
    
    return (
      <Link
        id={episode.id} 
        className={`${backgroundClass} p-8 cursor-pointer block`}
        href={`${episode.id}`}
      >
        {content}
      </Link>
    );
  }

  return (
    <div 
      id={episode.id} 
      onClick={onSelect} 
      className={`${STYLES.hoverBackground} p-8 cursor-pointer`}
    >
      <CollapsedEpisode />
    </div>
  );
}

// Composant Timeline purement informationnel
function EpisodeTimeline({ progress, duration }: { progress: string; duration: string }) {
  const progressPercent = calculateEpisodeProgress(progress, duration);

  return (
    <div className="flex items-center gap-x-3 min-w-[120px]">
      <div className={`relative w-[135px] h-1 ${STYLES.progressBar} rounded-full overflow-hidden`}>
        <div 
          className={`absolute left-0 top-0 h-full ${STYLES.progressFill} rounded-full transition-all duration-300 border-r border-r-white`}
          style={{ width: `${Math.min(progressPercent, 100)}%` }}
        />
      </div>
    </div>
  );
}