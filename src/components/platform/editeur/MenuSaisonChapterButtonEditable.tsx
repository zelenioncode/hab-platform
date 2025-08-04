"use client";

import { EpisodesIcon } from "@/components/platform/Icon"; 
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  ExternalLinkIcon,
} from "lucide-react";
import { ANIMATION_CONFIG, STYLES } from "@/constants";
import Link from "next/link";
import { useCallback, useState } from "react";
import { useMainStore, calculateEpisodeProgress } from "@/store/mainStore";
import { Episode, Season } from "@/types";
import { createPortal } from "react-dom";
import { usePathname } from "next/navigation"; // ✅ AJOUT pour récupérer l'URL
import {
  EditableText,
  AddButton,
  DeleteButton,
  ImageEditor,
} from "./EditableComponents";
import { useEditionStore } from "@/store/editStore";

export default function MenuSaisonChapterButtonEditable() {
  const store = useMainStore();
  const data = store.data;
  const seasonsMenu = store.seasonsMenu;
  const selectedSeason = store.getSelectedSeason();
  const pathname = usePathname(); // ✅ Récupération de l'URL actuelle

  const edition = useEditionStore();

  const [isOpen, setIsOpen] = useState(false);

  // ✅ NOUVELLE FONCTION : Trouver l'épisode par UUID depuis l'URL
  const findEpisodeByUrlUuid = useCallback(() => {
    if (!data || !pathname) return null;

    // Extraire l'UUID du dernier segment de l'URL
    const pathSegments = pathname.split('/');
    const urlUuid = pathSegments[pathSegments.length - 1];

    // Parcourir toutes les saisons et épisodes pour trouver l'UUID correspondant
    for (let seasonIndex = 0; seasonIndex < data.seasons.length; seasonIndex++) {
      const season = data.seasons[seasonIndex];
      for (let episodeIndex = 0; episodeIndex < season.episodes.length; episodeIndex++) {
        const episode = season.episodes[episodeIndex];
        if (episode.id === urlUuid) {
          return {
            seasonIndex,
            episodeIndex,
            episode,
          };
        }
      }
    }

    return null;
  }, [data, pathname]);

  // ✅ MODIFICATION : Gestion de l'ouverture avec UUID
  const handleOpen = useCallback(() => {
    if (data?.id) {
      edition.setCurrentFormationId(data.id);
    }

    // ✅ Trouver l'épisode par UUID depuis l'URL
    const episodeFromUrl = findEpisodeByUrlUuid();

    if (episodeFromUrl) {
      // ✅ Ouvrir directement sur l'épisode trouvé
      store.selectSeason(episodeFromUrl.seasonIndex);
      store.selectEpisode(episodeFromUrl.episodeIndex);
    } else {
      // ✅ Si aucun épisode trouvé, retourner à la vue des saisons
      store.returnToSeasons();
    }
    
    setIsOpen(true);
  }, [store, data?.id, edition, findEpisodeByUrlUuid]);

  const handleClose = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Navigation vers une saison
  const handleSaisonSelect = useCallback(
    (seasonIndex: number) => {
      store.selectSeason(seasonIndex);
    },
    [store]
  );

  // Retour à la liste des saisons
  const handleReturnToSeasons = useCallback(() => {
    store.returnToSeasons();
  }, [store]);

  // Sélection d'un épisode
  const handleEpisodeSelect = useCallback(
    (episodeIndex: number) => {
      if (seasonsMenu.selectedSeasonIndex !== null) {
        store.selectEpisode(episodeIndex);
      }
    },
    [seasonsMenu.selectedSeasonIndex, store]
  );

  if (!data) return null;

  const isInSeasonView =
    seasonsMenu.selectedSeasonIndex !== null &&
    seasonsMenu.selectedSeasonIndex >= 0 &&
    seasonsMenu.viewMode === "chapters";

  // ✅ CONTENU DU MENU À RENDRE DANS LE PORTAL
  const menuContent = (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* ✅ OVERLAY PLEIN ÉCRAN pour détecter les clics extérieurs */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={ANIMATION_CONFIG.menuTransition}
            className="fixed inset-0 z-20 bg-black/20"
            onClick={handleClose}
          />

          {/* ✅ MENU POSITIONNÉ AU CENTRE DE L'ÉCRAN */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={ANIMATION_CONFIG.menuTransition}
            className="fixed bottom-32 -right-[750px] transform z-30"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              className={`${STYLES.menuBackground} backdrop-blur-sm rounded-lg min-w-[750px] max-h-[660px] min-h-[660px]`}
            >
              <div className="relative overflow-hidden min-w-[750px] max-h-[660px] min-h-[660px]">
                <motion.div
                  className="flex"
                  initial={{
                    x: isInSeasonView ? -750 : 0, // ✅ Animation basée sur isInSeasonView
                  }}
                  animate={{
                    x: isInSeasonView ? -750 : 0,
                  }}
                  transition={ANIMATION_CONFIG.slideTransition}
                >
                  {/* Vue des saisons */}
                  <div className="min-w-[750px] flex-shrink-0">
                    <AllSaisonBlock
                      formationTitle={data.title}
                      formationId={data.id}
                      seasons={data.seasons}
                      currentSeasonIndex={seasonsMenu.selectedSeasonIndex || 0}
                      onSaisonSelect={handleSaisonSelect}
                    />
                  </div>

                  {/* Vue des épisodes */}
                  <div className="min-w-[750px] flex-shrink-0">
                    {selectedSeason && (
                      <SaisonBlock
                        season={selectedSeason}
                        formationId={data.id}
                        seasonIndex={seasonsMenu.selectedSeasonIndex!}
                        selectedEpisodeIndex={seasonsMenu.selectedEpisodeIndex}
                        currentEpisodeId={findEpisodeByUrlUuid()?.episode.id}
                        onEpisodeSelect={handleEpisodeSelect}
                        onSaisonReturn={handleReturnToSeasons}
                      />
                    )}
                  </div>
                </motion.div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );

  return (
    <>
      {/* ✅ BOUTON d'ouverture reste dans le player */}
      <div className="relative" onClick={(e) => e.stopPropagation()}>
        <motion.button
          onClick={handleOpen}
          whileHover={{ scale: 1.05 }}
          transition={ANIMATION_CONFIG.menuTransition}
          className="relative z-10"
        >
          <EpisodesIcon className="w-[3.3em]" />
        </motion.button>
      </div>

      {/* ✅ MENU RENDU DANS UN PORTAL (hors du MediaController) */}
      {typeof window !== "undefined" &&
        createPortal(
          menuContent,
          document.body // ✅ Rendu directement dans body
        )}
    </>
  );
}

// ✅ RESTE DU CODE IDENTIQUE
function AllSaisonBlock({
  formationTitle,
  formationId,
  seasons,
  currentSeasonIndex,
  onSaisonSelect,
}: {
  formationTitle: string;
  formationId: string;
  seasons: Season[];
  currentSeasonIndex: number;
  onSaisonSelect: (seasonIndex: number) => void;
}) {
  return (
    <div className={STYLES.menuBackground}>
      {/* ✅ TITRE FORMATION ÉDITABLE */}
      <div
        className="flex items-center justify-start px-5 py-4"
        onClick={(e) => e.stopPropagation()}
      >
        <EditableText
          value={formationTitle}
          editingId="formation-title-menu"
          actionType="formation-title"
          formationId={formationId}
          placeholder="Titre de la formation..."
          className={`${STYLES.textWhite} text-2xl font-bold`}
        />
      </div>

      {/* ✅ BOUTON AJOUTER SAISON */}
      <div className="px-4 mb-2" onClick={(e) => e.stopPropagation()}>
        <AddButton
          text="Ajouter une saison"
          actionType="add-season"
          formationId={formationId}
          className="w-full"
        />
      </div>

      <div className="flex flex-col gap-y-0 w-full h-full overflow-y-auto max-h-[calc(660px-70px)]">
        {seasons.map((season, index) => {
          const isSelected = currentSeasonIndex === index;

          return (
            <div key={season.id} className="group/season-item">
              <div
                className={`flex items-center justify-start py-4 px-4 ${
                  STYLES.hoverBackground
                } group/saison cursor-pointer ${
                  isSelected
                    ? `${STYLES.focusBorder}`
                    : `${STYLES.menuBackground} ${STYLES.transparentBorder}`
                } w-full`}
                onClick={() => onSaisonSelect(index)}
              >
                {isSelected ? (
                  <CheckIcon className="w-6 h-6 mr-4" />
                ) : (
                  <div className="w-6 h-6 mr-4" />
                )}

                <div
                  className="flex-1 text-left"
                  onClick={(e) => e.stopPropagation()}
                >
                  <EditableText
                    value={season.title}
                    editingId={`season-title-${season.id}`}
                    actionType="season-title"
                    formationId={formationId}
                    seasonId={season.id}
                    placeholder="Titre de la saison..."
                    className={`${STYLES.textWhite} text-xl font-bold`}
                  />
                </div>

                <div className="flex items-center gap-2">
                  <div
                    className="opacity-0 group-hover/season-item:opacity-100 transition-opacity duration-200"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <DeleteButton
                      actionType="delete-season"
                      formationId={formationId}
                      seasonId={season.id}
                      confirmText={`Supprimer "${season.title}" ?`}
                    />
                  </div>

                  <ArrowRightIcon className="w-6 h-6 transition-transform duration-300 opacity-0 group-hover/saison:opacity-100" />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function SaisonBlock({
  season,
  formationId,
  seasonIndex,
  selectedEpisodeIndex,
  currentEpisodeId,
  onEpisodeSelect,
  onSaisonReturn,
}: {
  season: Season;
  formationId: string;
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
        <div className="flex-1 text-left" onClick={(e) => e.stopPropagation()}>
          <EditableText
            value={season.title}
            editingId={`season-title-header-${season.id}`}
            actionType="season-title"
            formationId={formationId}
            seasonId={season.id}
            placeholder="Titre de la saison..."
            className={`${STYLES.textWhite} text-2xl font-bold`}
          />
        </div>
      </button>

      <div className="px-4 mb-2 grid grid-cols-2 gap-2" onClick={(e) => e.stopPropagation()}>
        <AddButton
          text="Ajouter un épisode"
          actionType="add-episode"
          formationId={formationId}
          seasonId={season.id}
          className="w-full"
        />
        {!season.episodes.some((episode) => episode.idRecap === true) && (
          <AddButton
            text="Ajouter un épisode récapitulatif"
            actionType="add-episode-recap"
            formationId={formationId}
            seasonId={season.id}
            className="w-full"
          />
        )}
      </div>

      <div className="flex flex-col overflow-y-auto max-h-[calc(660px-70px)] w-full max-w-[750px] h-full pb-52">
        {(() => {
          const normalEpisodes = season.episodes.filter(episode => episode.idRecap !== true);
          const recapEpisodes = season.episodes.filter(episode => episode.idRecap === true);
          
          const sortedEpisodes = [
            ...normalEpisodes.sort((a, b) => a.number - b.number),
            ...recapEpisodes.sort((a, b) => a.number - b.number)
          ];
          
          return sortedEpisodes.map((episode, index) => {
            const originalIndex = season.episodes.findIndex(ep => ep.id === episode.id);
            
            return (
              <EpisodeBlock
                key={episode.id}  
                episode={episode}
                formationId={formationId}
                episodeIndex={originalIndex}
                seasonIndex={seasonIndex}
                isSelected={selectedEpisodeIndex === originalIndex}
                isCurrentlyPlaying={currentEpisodeId === episode.id}
                onSelect={() => onEpisodeSelect(originalIndex)}
              />
            );
          });
        })()}
      </div>
    </div>
  );
}

function EpisodeBlock({
  episode,
  formationId,
  episodeIndex,
  seasonIndex,
  isSelected,
  isCurrentlyPlaying,
  onSelect,
}: {
  episode: Episode;
  formationId: string;
  episodeIndex: number;
  seasonIndex: number;
  isSelected: boolean;
  isCurrentlyPlaying: boolean;
  onSelect: () => void;
}) {
  const backgroundClass = isSelected
    ? STYLES.darkBackground
    : STYLES.menuBackground;

  const EpisodeContent = () => (
    <div
      className={`space-y-4 group/episode `}
      id={seasonIndex.toString() + episodeIndex.toString()}
    >
      <div className="flex gap-x-4 items-center justify-between">
        <div className="flex-1" onClick={(e) => e.stopPropagation()}>
          <EditableText
            value={`${episode.title}`}
            editingId={`episode-title-${episode.id}`}
            actionType="episode-title"
            formationId={formationId}
            episodeId={episode.id}
            placeholder="Titre de l'épisode..."
            className={`${STYLES.textWhite} text-xl leading-normal font-bold`}
          />
        </div>

        <div className="flex items-center gap-2">
          {!isCurrentlyPlaying && (
            <Link
              href={`${episode.id}`}
              onClick={(e) => e.stopPropagation()}
              className="opacity-0 group-hover/episode:opacity-100 transition-all duration-200 p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/20 rounded-lg"
              title="Aller à cet épisode"
            >
              <ArrowRightIcon className="w-5 h-5" />
            </Link>
          )}

          <div
            className="opacity-0 group-hover/episode:opacity-100 transition-opacity duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <DeleteButton
              actionType="delete-episode"
              formationId={formationId}
              episodeId={episode.id}
              confirmText={`Supprimer "${episode.title}" ?`}
            />
          </div>

          <EpisodeTimeline
            progress={episode.progress}
            duration={episode.duration}
          />
        </div>
      </div>

      <div className="flex items-start justify-start gap-x-8">
        <div
          className="relative aspect-video w-full max-w-[250px]"
          onClick={(e) => e.stopPropagation()}
        >
          <ImageEditor
            currentUrl={episode.thumbnail}
            editingId={`episode-thumbnail-${episode.id}`}
            formationId={formationId}
            episodeId={episode.id}
            className="aspect-video object-cover object-center w-full h-full rounded"
          />
        </div>
        <div className="flex-1" onClick={(e) => e.stopPropagation()}>
          <EditableText
            value={episode.synopsis}
            editingId={`episode-synopsis-${episode.id}`}
            actionType="episode-synopsis"
            formationId={formationId}
            episodeId={episode.id}
            placeholder="Synopsis de l'épisode..."
            multiline={true}
            className={`${STYLES.textWhite} text-lg font-medium leading-[1.3] tracking-wide`}
          />
        </div>
      </div>
    </div>
  );

  const CollapsedEpisode = () => (
    <div className={`flex gap-x-4 items-center justify-between group/episode-collapsed relative `}>
      <div className="flex-1" onClick={(e) => e.stopPropagation()}>
        <EditableText
          value={`${episode.title}`}
          editingId={`episode-title-collapsed-${episode.id}`}
          actionType="episode-title"
          formationId={formationId}
          episodeId={episode.id}
          placeholder="Titre de l'épisode..."
          className={`${STYLES.textWhite} text-xl font-bold`}
        />
      </div>

      <div className="flex items-center gap-2">
        {!isCurrentlyPlaying && (
          <Link
            href={`${episode.id}`}
            onClick={(e) => e.stopPropagation()}
            className="opacity-0 group-hover/episode-collapsed:opacity-100 transition-all duration-200 p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/20 rounded-lg"
            title="Aller à cet épisode"
          >
            <ExternalLinkIcon className="w-4 h-4" />
          </Link>
        )}

        <div
          className="opacity-0 group-hover/episode-collapsed:opacity-100 transition-opacity duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          <DeleteButton
            actionType="delete-episode"
            formationId={formationId}
            episodeId={episode.id}
            confirmText={`Supprimer "${episode.title}" ?`}
          />
        </div>

        <EpisodeTimeline
          progress={episode.progress}
          duration={episode.duration}
        />
      </div>
    </div>
  );

  if (isSelected) {
    const content = <EpisodeContent />;

    return (
      <div id={episode.id} className={`${backgroundClass} p-8 ${episode.idRecap ? "ring-2 ring-red-500 border-2 border-red-500" : ""}`}>
        {content}
      </div>
    );
  }

  return (
    <div
      id={episode.id}
      onClick={(e) => {
        e.stopPropagation();
        onSelect();
      }}
      className={`${STYLES.hoverBackground} p-8 cursor-pointer ${episode.idRecap ? "ring-2 ring-red-500 border-2 border-red-500" : ""}`}
    >
      <CollapsedEpisode />
    </div>
  );
}

function EpisodeTimeline({
  progress,
  duration,
}: {
  progress: string | null;
  duration: string | null;
}) {
  const progressPercent = calculateEpisodeProgress(
    progress || "00:00:00",
    duration || "00:00:00"
  );

  return (
    <div className="flex items-center gap-x-3 min-w-[120px]">
      <div
        className={`relative w-[135px] h-1 ${STYLES.progressBar} rounded-full overflow-hidden`}
      >
        <div
          className={`absolute left-0 top-0 h-full ${STYLES.progressFill} rounded-full transition-all duration-300 border-r border-r-white`}
          style={{ width: `${Math.min(progressPercent, 100)}%` }}
        />
      </div>
      {progressPercent > 0 && (
        <span className="text-xs text-gray-400 min-w-[35px]">
          {Math.round(progressPercent)}%
        </span>
      )}
    </div>
  );
}