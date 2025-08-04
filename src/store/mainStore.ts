import {
  Action,
  CurrentEpisodeInfo,
  FormationsUnifiedPlayerData,
  MainActions,
  MainState,
  NextEpisode,
  Objective,
} from "@/types";
import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { persist } from "zustand/middleware";

const initialState: MainState = {
  data: null,
  navigation: {
    nextEpisode: null,
  },
  currentPlayback: null,
  currentEpisodeId: null,
  seasonsMenu: {
    selectedSeasonIndex: null,
    selectedEpisodeIndex: null,
    viewMode: "seasons",
  },
  objectivesModal: {
    objectives: [],
  },
  speedMenu: {
    isOpen: false,
    playbackRate: 1,
  },
  modalsState: {
    isAnyModalOpen: false,
    openModals: [],
  },
};

export const mainReducer = (state: MainState, action: Action): MainState => {
  switch (action.type) {
    case "SET_DATA":
      return {
        ...state,
        data: action.payload,
      };

    case "SET_NAVIGATION_NEXT_EPISODE":
      return {
        ...state,
        navigation: {
          ...state.navigation,
          nextEpisode: action.payload,
        },
      };

    case "SET_CURRENT_PLAYBACK":
      return {
        ...state,
        currentPlayback: action.payload,
      };

    case "SET_CURRENT_EPISODE_ID":
      return {
        ...state,
        currentEpisodeId: action.payload,
      };

    case "GO_TO_NEXT_EPISODE":
      return {
        ...state,
        currentPlayback: action.payload,
      };

    case "UPDATE_CURRENT_TIME":
      if (!state.currentPlayback) return state;

      return {
        ...state,
        currentPlayback: {
          ...state.currentPlayback,
          currentTime: action.payload,
        },
      };

    case "SELECT_SEASON":
      return {
        ...state,
        seasonsMenu: {
          ...state.seasonsMenu,
          selectedSeasonIndex: action.payload,
          selectedEpisodeIndex: null,
          viewMode: "chapters",
        },
      };

    case "SELECT_EPISODE":
      return {
        ...state,
        seasonsMenu: {
          ...state.seasonsMenu,
          selectedEpisodeIndex: action.payload,
        },
      };

    case "RETURN_TO_SEASONS":
      return {
        ...state,
        seasonsMenu: {
          ...state.seasonsMenu,
          selectedSeasonIndex: null,
          selectedEpisodeIndex: null,
          viewMode: "seasons",
        },
      };

      case "TOGGLE_OBJECTIVES_MODAL":
        if (!state.data) return state;
        
        return {
          ...state,
          data: {
            ...state.data,
            objectives: state.data.objectives.map((objective) =>
              objective.id === action.payload
                ? { ...objective, isCompleted: !objective.isCompleted }
                : objective
            ),
          },
        };


        case "TOGGLE_SPEED_MENU":
            return {
              ...state,
              speedMenu: {
                ...state.speedMenu,
                isOpen: !state.speedMenu.isOpen,
              },
            };
      
          case "CLOSE_SPEED_MENU":
            return {
              ...state,
              speedMenu: {
                ...state.speedMenu,
                isOpen: false,
              },
            };
      
          case "UPDATE_PLAYBACK_RATE":
            return {
              ...state,
              speedMenu: {
                ...state.speedMenu,
                playbackRate: action.payload,
              },
            };

          case "TOGGLE_MODAL":
            return {
              ...state,
              modalsState: {
                ...state.modalsState,
                openModals: [...state.modalsState.openModals, action.payload],
                isAnyModalOpen: true,
              },
            };

          case "CLOSE_MODAL":
            return {
              ...state,
              modalsState: {
                ...state.modalsState,
                openModals: state.modalsState.openModals.filter(modal => modal !== action.payload),
                isAnyModalOpen: state.modalsState.openModals.length > 0,
              },
            };

 

          default:
        return state;
  }
};

export const useMainStore = create<MainState & MainActions>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        setData: (data: FormationsUnifiedPlayerData) => {
          set((state) =>
            mainReducer(state, {
              type: "SET_DATA",
              payload: data,
            })
          );
        },

        setCurrentEpisodeId: (episodeId: string) => {
          set((state) =>
            mainReducer(state, {
              type: "SET_CURRENT_EPISODE_ID",
              payload: episodeId,
            })
          );
        },

        setNavigationNextEpisode: (nextEpisode: NextEpisode) => {
          set((state) =>
            mainReducer(state, {
              type: "SET_NAVIGATION_NEXT_EPISODE",
              payload: nextEpisode,
            })
          );
        },

        setCurrentPlayback: (
          seasonNumber: number,
          episodeNumber: number,
          currentTime: number = 0
        ) => {
          const state = get();

          const newPlayback = { seasonNumber, episodeNumber, currentTime };

          // ✅ Mettre à jour le currentPlayback
          set((currentState) =>
            mainReducer(currentState, {
              type: "SET_CURRENT_PLAYBACK",
              payload: newPlayback,
            })
          );

          // ✅ Calculer et mettre à jour le nextEpisode
          if (state.data) {
            const nextEpisode = calculateNextEpisode(
              state.data,
              seasonNumber,
              episodeNumber
            );
            set((currentState) =>
              mainReducer(currentState, {
                type: "SET_NAVIGATION_NEXT_EPISODE",
                payload: nextEpisode,
              })
            );
          }
        },

        goToNextEpisode: () => {
          const state = get();
          const nextEpisode = state.navigation.nextEpisode;

          if (nextEpisode?.episode && nextEpisode?.season) {
            const newPlayback = {
              seasonNumber: nextEpisode.season.number,
              episodeNumber: nextEpisode.episode.number,
              currentTime: 0,
            };

            set((currentState) =>
              mainReducer(currentState, {
                type: "GO_TO_NEXT_EPISODE",
                payload: newPlayback,
              })
            );

            // ✅ Recalculer le nextEpisode après la navigation
            if (state.data) {
              const newNextEpisode = calculateNextEpisode(
                state.data,
                nextEpisode.season.number,
                nextEpisode.episode.number
              );
              set((currentState) =>
                mainReducer(currentState, {
                  type: "SET_NAVIGATION_NEXT_EPISODE",
                  payload: newNextEpisode,
                })
              );
            }
          }
        },

        updateCurrentTime: (currentTime: number) => {
          set((state) =>
            mainReducer(state, {
              type: "UPDATE_CURRENT_TIME",
              payload: currentTime,
            })
          );
        },

        selectSeason: (seasonIndex: number) => {
          set((state) =>
            mainReducer(state, {
              type: "SELECT_SEASON",
              payload: seasonIndex,
            })
          );
        },

        selectEpisode: (episodeIndex: number) => {
          set((state) =>
            mainReducer(state, {
              type: "SELECT_EPISODE",
              payload: episodeIndex,
            })
          );
        },

        returnToSeasons: () => {
          set((state) =>
            mainReducer(state, {
              type: "RETURN_TO_SEASONS",
            })
          );
        },

        toggleObjectivesModal: (objectiveId: Objective['id']) => {
            set((state) =>
              mainReducer(state, {
                type: "TOGGLE_OBJECTIVES_MODAL",
                payload: objectiveId,
              })
            );
          },
          
          toggleSpeedMenu: () => {
            set((state) =>
              mainReducer(state, {
                type: "TOGGLE_SPEED_MENU",
              })
            );
          },
  
          closeSpeedMenu: () => {
            set((state) =>
              mainReducer(state, {
                type: "CLOSE_SPEED_MENU",
              })
            );
          },
  
          updatePlaybackState: ({ playbackRate }: { playbackRate: number }) => {
            set((state) =>
              mainReducer(state, {
                type: "UPDATE_PLAYBACK_RATE",
                payload: playbackRate,
              })
            );
          },


        openModal: (modalId) => set((state) => ({
            modalsState: {
              isAnyModalOpen: true,
              openModals: [...state.modalsState.openModals, modalId],
            }
          })),
        
          closeModal: (modalId) => set((state) => {
            const newOpenModals = state.modalsState.openModals.filter(id => id !== modalId);
            return {
              modalsState: {
                isAnyModalOpen: newOpenModals.length > 0,
                openModals: newOpenModals,
              }
            };
          }),
        
        
        isModalOpen: (modalId: string) => {
            const state = get();
            return state.modalsState.openModals.includes(modalId);
        },
        
        isAnyModalOpen: () => {
            const state = get();
            return state.modalsState.isAnyModalOpen;
        },

  
        // ✅ GETTERS UTILES
        getCurrentEpisode: (): CurrentEpisodeInfo | null => {
          const state = get();
          if (!state.data || !state.currentPlayback) return null;

          const { seasonNumber, episodeNumber } = state.currentPlayback;
          const seasonIndex = seasonNumber - 1;
          const episodeIndex = episodeNumber - 1;

          if (seasonIndex >= 0 && seasonIndex < state.data.seasons.length) {
            const season = state.data.seasons[seasonIndex];
            if (episodeIndex >= 0 && episodeIndex < season.episodes.length) {
              const episode = season.episodes[episodeIndex];
              return {
                episode,
                season,
                seasonIndex,
                episodeIndex,
              };
            }
          }
          return null;
        },

        getSelectedSeason: () => {
          const state = get();
          if (!state.data || state.seasonsMenu.selectedSeasonIndex === null)
            return null;

          const seasonIndex = state.seasonsMenu.selectedSeasonIndex;
          if (seasonIndex >= 0 && seasonIndex < state.data.seasons.length) {
            return state.data.seasons[seasonIndex];
          }
          return null;
        },
      }),
      {
        name: "main-store",
        partialize: (state) => ({
          // ✅ Ne persister que les données essentielles
          currentPlayback: state.currentPlayback,
          currentEpisodeId: state.currentEpisodeId,
        }),
        // ✅ Callback appelé après la restauration des données persistées
        onRehydrateStorage: () => (state) => {
          if (state) {
            // Réinitialiser les données qui doivent être recalculées
            state.navigation = { nextEpisode: null };
            state.data = null;

            state.seasonsMenu = {
              selectedSeasonIndex: null,
              selectedEpisodeIndex: null,
              viewMode: "seasons",
            };
            state.modalsState = {
              isAnyModalOpen: false,
              openModals: [],
            };
          }
        },
      }
    )
  )
);

/**
 * FUNCTIONS HELPERS
 */

const calculateNextEpisode = (
  data: FormationsUnifiedPlayerData,
  seasonNumber: number,
  episodeNumber: number
): NextEpisode => {
  // ✅ Conversion correcte numéro -> index
  const currentSeasonIndex = seasonNumber - 1;
  const currentEpisodeIndex = episodeNumber - 1;

  // Vérifier si la saison actuelle existe
  if (currentSeasonIndex >= data.seasons.length || currentSeasonIndex < 0) {
    return { episode: null, season: null };
  }

  const currentSeason = data.seasons[currentSeasonIndex];

  // Vérifier si l'épisode actuel existe
  if (
    currentEpisodeIndex >= currentSeason.episodes.length ||
    currentEpisodeIndex < 0
  ) {
    return { episode: null, season: null };
  }

  // ✅ Logique pour trouver l'épisode suivant
  const nextEpisodeIndex = currentEpisodeIndex + 1;

  // Si il y a un épisode suivant dans la même saison
  if (nextEpisodeIndex < currentSeason.episodes.length) {
    return {
      episode: currentSeason.episodes[nextEpisodeIndex],
      season: currentSeason,
    };
  }

  // ✅ Sinon, chercher dans la saison suivante
  const nextSeasonIndex = currentSeasonIndex + 1;
  if (nextSeasonIndex < data.seasons.length) {
    const nextSeason = data.seasons[nextSeasonIndex];
    if (nextSeason.episodes.length > 0) {
      return {
        episode: nextSeason.episodes[0],
        season: nextSeason,
      };
    }
  }

  // Aucun épisode suivant trouvé
  return { episode: null, season: null };
};

export const calculateEpisodeProgress = (
  progress: string,
  duration: string
): number => {
  // Convertir le progrès en nombre (supporte "67" ou "67%")
  const progressValue = parseFloat(progress.replace("%", ""));

  // Si le progrès est déjà un pourcentage, le retourner
  if (progress.includes("%") || progressValue <= 100) {
    return Math.max(0, Math.min(100, progressValue));
  }

  // Sinon, essayer de calculer basé sur la durée
  // Format attendu pour duration: "18:45" ou "1:23:45"
  const durationParts = duration.split(":").map((part) => parseInt(part, 10));
  let totalSeconds = 0;

  if (durationParts.length === 2) {
    // Format MM:SS
    totalSeconds = durationParts[0] * 60 + durationParts[1];
  } else if (durationParts.length === 3) {
    // Format HH:MM:SS
    totalSeconds =
      durationParts[0] * 3600 + durationParts[1] * 60 + durationParts[2];
  }

  if (totalSeconds > 0) {
    const percentage = (progressValue / totalSeconds) * 100;
    return Math.max(0, Math.min(100, percentage));
  }

  return Math.max(0, Math.min(100, progressValue));
};
