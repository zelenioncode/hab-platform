/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * STORE D'ÉDITION OPTIMISÉ POUR ÉVITER LES BOUCLES INFINIES
 *
 * Approche avec un seul abonnement principal et sélecteurs stables
 */

import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { persist } from "zustand/middleware";
import { SupabaseEditService } from "@/services/supabaseEditService";
import { useMainStore } from "./mainStore";

// ==========================================
// TYPES D'ÉDITION
// ==========================================

interface EditState {
  isEditing: boolean;
  elementId: string | null;
  elementType: string | null;
  originalValue: unknown;
  currentValue: unknown;
}

interface LoadingState {
  isLoading: boolean;
  operation: string | null;
}

interface ErrorState {
  hasError: boolean;
  message: string | null;
}

// ==========================================
// ACTIONS PAR ENTITÉ
// ==========================================

interface FormationActions {
  updateTitle: (formationId: string, newTitle: string) => Promise<void>;
}

interface SeasonActions {
  updateTitle: (
    formationId: string,
    seasonId: string,
    newTitle: string
  ) => Promise<void>;
  create: (formationId: string) => Promise<void>;
  delete: (formationId: string, seasonId: string) => Promise<void>;
}

interface EpisodeActions {
  updateTitle: (
    formationId: string,
    episodeId: string,
    newTitle: string
  ) => Promise<void>;
  // ✅ CORRIGÉ : thumbnail prend maintenant un File
  updateThumbnail: (
    formationId: string,
    episodeId: string,
    thumbnailFile: File
  ) => Promise<void>;
  updateSynopsis: (
    formationId: string,
    episodeId: string,
    newSynopsis: string
  ) => Promise<void>;

  updateVideo: (
    formationId: string,
    episodeId: string,
    videoFile: File
  ) => Promise<void>;
  replaceVideo: (
    formationId: string,
    episodeId: string,
    newVideoFile: File
  ) => Promise<void>;
  removeVideo: (formationId: string, episodeId: string) => Promise<void>;
  checkVideoStatus: (
    formationId: string,
    episodeId: string,
    assetId: string
  ) => Promise<{ status: string; playbackId?: string; ready: boolean }>;

  updateVtt: (
    formationId: string,
    episodeId: string,
    vttFile: File
  ) => Promise<void>;
  removeVtt: (formationId: string, episodeId: string) => Promise<void>;

  create: (formationId: string, seasonId: string) => Promise<void>;
  createRecap: (formationId: string, seasonId: string) => Promise<void>;
  delete: (formationId: string, episodeId: string) => Promise<void>;
}

interface ObjectiveActions {
  updateTitle: (
    formationId: string,
    objectiveId: string,
    newTitle: string
  ) => Promise<void>;
  updateDescription: (
    formationId: string,
    objectiveId: string,
    newDescription: string
  ) => Promise<void>;
  toggle: (formationId: string, objectiveId: string) => Promise<void>;
  create: (formationId: string, seasonId: string) => Promise<void>;
  delete: (formationId: string, objectiveId: string) => Promise<void>;
}

interface DocumentActions {
  updateName: (
    formationId: string,
    documentId: string,
    newName: string
  ) => Promise<void>;
  updateDescription: (
    formationId: string,
    documentId: string,
    newDescription: string
  ) => Promise<void>;
  uploadFile: (
    formationId: string,
    documentId: string,
    file: File
  ) => Promise<void>;
  create: (
    formationId: string,
    type: "documents" | "images" | "videos"
  ) => Promise<void>;
  delete: (formationId: string, documentId: string) => Promise<void>;
}

interface EditActions {
  setEditMode: (isEditMode: boolean) => void;
  toggleEditMode: () => void;
  startEditing: (
    elementId: string,
    elementType: string,
    originalValue: unknown
  ) => void;
  stopEditing: () => void;
  updateCurrentValue: (newValue: unknown) => void;
  cancelEditing: () => void;
  setLoading: (isLoading: boolean, operation?: string) => void;
  setError: (hasError: boolean, message?: string) => void;
  clearError: () => void;
  isElementEditing: (elementId: string) => boolean;
  getCurrentEditValue: () => unknown;
  reset: () => void;
}

// ==========================================
// INTERFACE PRINCIPALE DU STORE
// ==========================================

interface EditionStore {
  // État global
  isEditMode: boolean;
  currentFormationId: string | null;

  // États d'édition
  editState: EditState;
  loadingState: LoadingState;
  errorState: ErrorState;

  // Actions regroupées par entité
  formation: FormationActions;
  seasons: SeasonActions;
  episodes: EpisodeActions;
  objectives: ObjectiveActions;
  documents: DocumentActions;

  // Actions générales
  edit: EditActions;

  // Utilitaires
  setCurrentFormationId: (formationId: string) => void;
  

  // ✅ NOUVEAU : Sélecteurs optimisés intégrés
  selectors: {
    canEdit: () => boolean;
    isElementEditing: (elementId: string) => boolean;
    getEditingContext: () => { isEditing: boolean; elementId: string | null };
    getAllActions: () => {
      formation: FormationActions;
      seasons: SeasonActions;
      episodes: EpisodeActions;
      objectives: ObjectiveActions;
      documents: DocumentActions;
    };
  };
}

// ==========================================
// ÉTAT INITIAL
// ==========================================

const initialState = {
  isEditMode: false,
  currentFormationId: null,

  editState: {
    isEditing: false,
    elementId: null,
    elementType: null,
    originalValue: null,
    currentValue: null,
  },

  loadingState: {
    isLoading: false,
    operation: null,
  },

  errorState: {
    hasError: false,
    message: null,
  },
};

// ==========================================
// STORE PRINCIPAL OPTIMISÉ
// ==========================================
const editService = SupabaseEditService.getInstance();

const updateMainStoreOptimistic = (formationId: string, updateFn: (data: any) => any) => {
  try {
    const mainStore = useMainStore.getState();
    
    if (mainStore.data?.id === formationId) {
      const updatedData = updateFn(mainStore.data);
      
      // ✅ UTILISER setState au lieu de setData pour respecter votre architecture
      useMainStore.setState((state) => ({
        ...state,
        data: updatedData
      }));
      
      console.log('✅ UI updated optimistically');
    }
  } catch (error) {
    console.warn('⚠️ Could not update UI optimistically:', error);
  }
};


export const useEditionStore = create<EditionStore>()(
  devtools(
    persist(
      (set, get) => ({
        ...initialState,

        // Utilitaire
        setCurrentFormationId: (formationId: string) => {
          set((state) => ({ ...state, currentFormationId: formationId }));
        },

        // ==========================================
        // ACTIONS FORMATION
        // ==========================================
        formation: {
          updateTitle: async (formationId: string, newTitle: string) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "update-formation-title");
              console.log("🔄 Updating formation title:", {
                formationId,
                newTitle,
              });

              const result = await editService.updateFormationTitle(
                formationId,
                newTitle
              );

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la mise à jour"
                );
              }

              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                title: newTitle,
                updated_at: new Date().toISOString(),
              }));

              console.log("✅ Formation title updated:", result.data);
              setLoading(false);

              // Optionnel : déclencher un refresh des données
              // await refetchFormationData(formationId);
            } catch (error) {
              console.error("❌ Error updating formation title:", error);
              setError(true, "Erreur lors de la mise à jour du titre");
              setLoading(false);
              throw error;
            }
          },
        },

        // ==========================================
        // ACTIONS SAISONS
        // ==========================================
        seasons: {
          updateTitle: async (
            formationId: string,
            seasonId: string,
            newTitle: string
          ) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "update-season-title");
              console.log("🔄 Updating season title:", {
                formationId,
                seasonId,
                newTitle,
              });

              const result = await editService.updateSeasonTitle(
                seasonId,
                newTitle
              );

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la mise à jour"
                );
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                seasons: data.seasons.map((season: any) =>
                  season.id === seasonId
                    ? {
                        ...season,
                        title: newTitle,
                        updated_at: new Date().toISOString(),
                      }
                    : season
                ),
              }));
              console.log("✅ Season title updated:", result.data);
              setLoading(false);
            } catch (error) {
              console.error("❌ Error updating season title:", error);
              setError(
                true,
                "Erreur lors de la mise à jour du titre de saison"
              );
              setLoading(false);
              throw error;
            }
          },

          create: async (formationId: string) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "create-season");
              console.log("➕ Creating new season:", { formationId });

              const result = await editService.createSeason(formationId);

              if (!result.success) {
                throw new Error(result.error || "Erreur lors de la création");
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                seasons: [
                  ...data.seasons,
                  {
                    ...result.data,
                    episodes: [], // Nouvelle saison vide
                  },
                ].sort((a: any, b: any) => a.number - b.number),
              }));
              console.log("✅ Season created:", result.data);
              setLoading(false);
            } catch (error) {
              console.error("❌ Error creating season:", error);
              setError(true, "Erreur lors de la création de la saison");
              setLoading(false);
              throw error;
            }
          },

          delete: async (formationId: string, seasonId: string) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "delete-season");
              console.log("🗑️ Deleting season:", { formationId, seasonId });

              const result = await editService.deleteSeason(seasonId);

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la suppression"
                );
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                seasons: data.seasons.filter(
                  (season: any) => season.id !== seasonId
                ),
              }));
              console.log("✅ Season deleted");
              setLoading(false);
            } catch (error) {
              console.error("❌ Error deleting season:", error);
              setError(true, "Erreur lors de la suppression de la saison");
              setLoading(false);
              throw error;
            }
          },
        },

        // ==========================================
        // ACTIONS ÉPISODES
        // ==========================================
        episodes: {
          updateTitle: async (
            formationId: string,
            episodeId: string,
            newTitle: string
          ) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "update-episode-title");
              console.log("🔄 Updating episode title:", {
                formationId,
                episodeId,
                newTitle,
              });

              const result = await editService.updateEpisodeTitle(
                episodeId,
                newTitle
              );

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la mise à jour"
                );
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                seasons: data.seasons.map((season: any) => ({
                  ...season,
                  episodes: season.episodes.map((episode: any) =>
                    episode.id === episodeId
                      ? {
                          ...episode,
                          title: newTitle,
                          updated_at: new Date().toISOString(),
                        }
                      : episode
                  ),
                })),
              }));

              console.log("✅ Episode title updated:", result.data);
              setLoading(false);
            } catch (error) {
              console.error("❌ Error updating episode title:", error);
              setError(
                true,
                "Erreur lors de la mise à jour du titre de l'épisode"
              );
              setLoading(false);
              throw error;
            }
          },
          updateThumbnail: async (
            formationId: string,
            episodeId: string,
            thumbnailFile: File
          ) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "update-episode-thumbnail");
              console.log("🖼️ Uploading episode thumbnail:", {
                formationId,
                episodeId,
                fileName: thumbnailFile.name,
              });

              const result = await editService.updateEpisodeThumbnail(
                episodeId,
                thumbnailFile
              );

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la mise à jour"
                );
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                seasons: data.seasons.map((season: any) => ({
                  ...season,
                  episodes: season.episodes.map((episode: any) =>
                    episode.id === episodeId
                      ? { ...episode, thumbnail: result.data?.thumbnail || "" }
                      : episode
                  ),
                })),
              }));
              console.log("✅ Episode thumbnail updated:", result.data);

              setLoading(false);
            } catch (error) {
              console.error("❌ Error updating episode thumbnail:", error);
              setError(true, "Erreur lors de la mise à jour de la miniature");
              setLoading(false);
              throw error;
            }
          },

          updateSynopsis: async (
            formationId: string,
            episodeId: string,
            newSynopsis: string
          ) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "update-episode-synopsis");
              console.log("🔄 Updating episode synopsis:", {
                formationId,
                episodeId,
                newSynopsis,
              });

              const result = await editService.updateEpisodeSynopsis(
                episodeId,
                newSynopsis
              );

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la mise à jour"
                );
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                seasons: data.seasons.map((season: any) => ({
                  ...season,
                  episodes: season.episodes.map((episode: any) =>
                    episode.id === episodeId
                      ? {
                          ...episode,
                          synopsis: newSynopsis,
                          updated_at: new Date().toISOString(),
                        }
                      : episode
                  ),
                })),
              }));
              console.log("✅ Episode synopsis updated:", result.data);
              setLoading(false);
            } catch (error) {
              console.error("❌ Error updating episode synopsis:", error);
              setError(true, "Erreur lors de la mise à jour de la synopsis");
              setLoading(false);
              throw error;
            }
          },

          // ✅ NOUVELLE ACTION : Upload/Update vidéo avec Mux
          updateVideo: async (
            formationId: string,
            episodeId: string,
            videoFile: File
          ) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "update-episode-video");
              console.log("🎬 Uploading episode video to Mux:", {
                formationId,
                episodeId,
                fileName: videoFile.name,
                size: videoFile.size,
              });

              const result = await editService.updateEpisodeVideo(
                episodeId,
                videoFile
              );

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de l'upload de la vidéo"
                );
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                seasons: data.seasons.map((season: any) => ({
                  ...season,
                  episodes: season.episodes.map((episode: any) =>
                    episode.id === episodeId
                      ? {
                          ...episode,
                          video_url:
                            result.data?.video_url || episode.video_url,
                          mux_asset_id:
                            result.data?.mux_asset_id || episode.mux_asset_id,
                          updated_at: new Date().toISOString(),
                        }
                      : episode
                  ),
                })),
              }));
              
              console.log(
                "✅ Episode video uploaded successfully:",
                result.data
              );

              setLoading(false);
            } catch (error) {
              console.error("❌ Error uploading episode video:", error);
              setError(true, "Erreur lors de l'upload de la vidéo");
              setLoading(false);
              throw error;
            }
          },

          // ✅ NOUVELLE ACTION : Remplacer une vidéo existante
          replaceVideo: async (
            formationId: string,
            episodeId: string,
            newVideoFile: File
          ) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "replace-episode-video");
              console.log("🔄 Replacing episode video:", {
                formationId,
                episodeId,
                fileName: newVideoFile.name,
              });

              const result = await editService.replaceEpisodeVideo(
                episodeId,
                newVideoFile
              );

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors du remplacement de la vidéo"
                );
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                seasons: data.seasons.map((season: any) => ({
                  ...season,
                  episodes: season.episodes.map((episode: any) =>
                    episode.id === episodeId
                      ? {
                          ...episode,
                          // ✅ Tous les nouveaux champs
                          video_url:
                            result.data?.video_url || episode.video_url,
                          mux_asset_id:
                            result.data?.mux_asset_id || episode.mux_asset_id,

                          updated_at: new Date().toISOString(),
                        }
                      : episode
                  ),
                })),
              }));
              console.log(
                "✅ Episode video replaced successfully:",
                result.data
              );
              setLoading(false);
            } catch (error) {
              console.error("❌ Error replacing episode video:", error);
              setError(true, "Erreur lors du remplacement de la vidéo");
              setLoading(false);
              throw error;
            }
          },

          // ✅ NOUVELLE ACTION : Supprimer une vidéo
          removeVideo: async (formationId: string, episodeId: string) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "remove-episode-video");
              console.log("🗑️ Removing episode video:", {
                formationId,
                episodeId,
              });

              const result = await editService.removeEpisodeVideo(episodeId);

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la suppression de la vidéo"
                );
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                seasons: data.seasons.map((season: any) => ({
                  ...season,
                  episodes: season.episodes.map((episode: any) =>
                    episode.id === episodeId
                      ? {
                          ...episode,
                          // ✅ Nettoyer TOUS les champs liés à la vidéo
                          video_url: "",
                          mux_asset_id: "",
                          mux_upload_id: "",
                          mux_status: "",
                          updated_at: new Date().toISOString(),
                        }
                      : episode
                  ),
                })),
              }));
              console.log("✅ Episode video removed successfully");
              setLoading(false);
            } catch (error) {
              console.error("❌ Error removing episode video:", error);
              setError(true, "Erreur lors de la suppression de la vidéo");
              setLoading(false);
              throw error;
            }
          },

          // ✅ NOUVELLE ACTION : Vérifier le statut de traitement Mux
          checkVideoStatus: async (
            formationId: string,
            episodeId: string,
            assetId: string
          ) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "check-video-status");
              console.log("🔍 Checking Mux asset status:", {
                formationId,
                episodeId,
                assetId,
              });

              const result = await editService.checkMuxAssetStatus(assetId);

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la vérification du statut"
                );
              }

              console.log("✅ Video status checked:", result.data);
              setLoading(false);
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                seasons: data.seasons.map((season: any) => ({
                  ...season,
                  episodes: season.episodes.map((episode: any) =>
                    episode.id === episodeId
                      ? {
                          ...episode,
                          mux_status: result.data?.status || episode.mux_status,
                          // ✅ Si la vidéo est prête, mettre à jour l'URL
                          video_url:
                            result.data?.ready && result.data?.playbackId
                              ? `https://stream.mux.com/${result.data.playbackId}.m3u8`
                              : episode.video_url,
                          updated_at: new Date().toISOString(),
                        }
                      : episode
                  ),
                })),
              }));
              return result.data!; // Retourner les données de statut
            } catch (error) {
              console.error("❌ Error checking video status:", error);
              setError(true, "Erreur lors de la vérification du statut");
              setLoading(false);
              throw error;
            }
          },

          updateVtt: async (
            formationId: string,
            episodeId: string,
            vttFile: File
          ) => {
            const { setLoading, setError } = get().edit;
        
            try {
              setLoading(true, "update-episode-vtt");
              console.log("📝 Uploading episode VTT:", {
                formationId,
                episodeId,
                fileName: vttFile.name,
                size: vttFile.size,
              });
        
              const result = await editService.updateEpisodeVtt(
                episodeId,
                vttFile
              );
        
              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de l'upload du VTT"
                );
              }
        
              // updateMainStoreOptimistic(formationId, (data) => ({
              //   ...data,
              //   seasons: data.seasons.map((season: any) => ({
              //     ...season,
              //     episodes: season.episodes.map((episode: any) =>
              //       episode.id === episodeId
              //         ? {
              //             ...episode,
              //             chapters_vtt: result.data?.chapters_vtt || episode.chapters_vtt,
              //           }
              //         : episode
              //     ),
              //   })),
              // }));
        
              console.log("✅ Episode VTT updated successfully:", result.data);
              setLoading(false);
            } catch (error) {
              console.error("❌ Error uploading episode VTT:", error);
              setError(true, "Erreur lors de l'upload du fichier VTT");
              setLoading(false);
              throw error;
            }
          },
        
          // ✅ NOUVELLE ACTION : Supprimer VTT
          removeVtt: async (formationId: string, episodeId: string) => {
            const { setLoading, setError } = get().edit;
        
            try {
              setLoading(true, "remove-episode-vtt");
              console.log("🗑️ Removing episode VTT:", {
                formationId,
                episodeId,
              });
        
              const result = await editService.removeEpisodeVtt(episodeId);
        
              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la suppression du VTT"
                );
              }
        
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                seasons: data.seasons.map((season: any) => ({
                  ...season,
                  episodes: season.episodes.map((episode: any) =>
                    episode.id === episodeId
                      ? {
                          ...episode,
                          chapters_vtt: null,
                          updated_at: new Date().toISOString(),
                        }
                      : episode
                  ),
                })),
              }));
        
              console.log("✅ Episode VTT removed successfully");
              setLoading(false);
            } catch (error) {
              console.error("❌ Error removing episode VTT:", error);
              setError(true, "Erreur lors de la suppression du fichier VTT");
              setLoading(false);
              throw error;
            }
          },

          create: async (formationId: string, seasonId: string) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "create-episode");
              console.log("➕ Creating new episode:", {
                formationId,
                seasonId,
              });

              const result = await editService.createEpisode(seasonId);

              if (!result.success) {
                throw new Error(result.error || "Erreur lors de la création");
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                seasons: data.seasons.map((season: any) =>
                  season.id === seasonId
                    ? {
                        ...season,
                        episodes: [...season.episodes, result.data].sort(
                          (a: any, b: any) => a.number - b.number
                        ),
                      }
                    : season
                ),
              }));
              console.log("✅ Episode created:", result.data);
              setLoading(false);
            } catch (error) {
              console.error("❌ Error creating episode:", error);
              setError(true, "Erreur lors de la création de l'épisode");
              setLoading(false);
              throw error;
            }
          },

          createRecap: async (formationId: string, seasonId: string) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "create-episode-recap");
              console.log("➕ Creating new episode recap:", { 
                formationId,
                seasonId,
              });

              const result = await editService.createEpisode(seasonId, {
                id_recap: true, 
              });

              if (!result.success) {
                throw new Error(result.error || "Erreur lors de la création");
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                seasons: data.seasons.map((season: any) =>
                  season.id === seasonId
                    ? {
                        ...season,
                        episodes: [...season.episodes, { ...result.data, idRecap: true }].sort( 
                          (a: any, b: any) => a.number - b.number
                        ),
                      }
                    : season
                ),
              }));
              console.log("✅ Episode created:", result.data);
              setLoading(false);
            } catch (error) {
              console.error("❌ Error creating episode:", error);
              setError(true, "Erreur lors de la création de l'épisode");
              setLoading(false);
              throw error;
            }
          },

          // ✅ ACTION DELETE MISE À JOUR pour nettoyer Mux
          delete: async (formationId: string, episodeId: string) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "delete-episode");
              console.log("🗑️ Deleting episode (with Mux cleanup):", {
                formationId,
                episodeId,
              });

              const result = await editService.deleteEpisode(episodeId);

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la suppression"
                );
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                seasons: data.seasons.map((season: any) => ({
                  ...season,
                  episodes: season.episodes.filter(
                    (episode: any) => episode.id !== episodeId
                  ),
                })),
              }));
              console.log("✅ Episode deleted (Mux asset cleaned up)");
              setLoading(false);
            } catch (error) {
              console.error("❌ Error deleting episode:", error);
              setError(true, "Erreur lors de la suppression de l'épisode");
              setLoading(false);
              throw error;
            }
          },
        },

        // ==========================================
        // ACTIONS OBJECTIFS
        // ==========================================
        objectives: {
          updateTitle: async (
            formationId: string,
            objectiveId: string,
            newTitle: string
          ) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "update-objective-title");
              console.log("🔄 Updating objective title:", {
                formationId,
                objectiveId,
                newTitle,
              });

              const result = await editService.updateObjectiveTitle(
                objectiveId,
                newTitle
              );

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la mise à jour"
                );
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                objectives:
                  data.objectives?.map((objective: any) =>
                    objective.id === objectiveId
                      ? {
                          ...objective,
                          title: newTitle,
                          updated_at: new Date().toISOString(),
                        }
                      : objective
                  ) || [],
              }));
              console.log("✅ Objective title updated:", result.data);
              setLoading(false);
            } catch (error) {
              console.error("❌ Error updating objective title:", error);
              setError(
                true,
                "Erreur lors de la mise à jour du titre de l'objectif"
              );
              setLoading(false);
              throw error;
            }
          },

          updateDescription: async (
            formationId: string,
            objectiveId: string,
            newDescription: string
          ) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "update-objective-description");
              console.log("🔄 Updating objective description:", {
                formationId,
                objectiveId,
                newDescription,
              });

              const result = await editService.updateObjectiveDescription(
                objectiveId,
                newDescription
              );

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la mise à jour"
                );
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                objectives:
                  data.objectives?.map((objective: any) =>
                    objective.id === objectiveId
                      ? {
                          ...objective,
                          description: newDescription,
                          updated_at: new Date().toISOString(),
                        }
                      : objective
                  ) || [],
              }));
              console.log("✅ Objective description updated:", result.data);
              setLoading(false);
            } catch (error) {
              console.error("❌ Error updating objective description:", error);
              setError(true, "Erreur lors de la mise à jour de la description");
              setLoading(false);
              throw error;
            }
          },

          toggle: async (formationId: string, objectiveId: string) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "toggle-objective");
              console.log("🔄 Toggling objective:", {
                formationId,
                objectiveId,
              });

              const result = await editService.toggleObjective(objectiveId);

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors du changement d'état"
                );
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                objectives:
                  data.objectives?.map((objective: any) =>
                    objective.id === objectiveId
                      ? {
                          ...objective,
                          isCompleted: !objective.isCompleted,
                          updated_at: new Date().toISOString(),
                        }
                      : objective
                  ) || [],
              }));
              console.log("✅ Objective toggled:", result.data);
              setLoading(false);
            } catch (error) {
              console.error("❌ Error toggling objective:", error);
              setError(true, "Erreur lors du changement d'état");
              setLoading(false);
              throw error;
            }
          },

          create: async (formationId: string, seasonId: string) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "create-objective");
              console.log("➕ Creating new objective:", {
                formationId,
                seasonId,
              });

              const result = await editService.createObjective(
                formationId,
                seasonId
              );

              if (!result.success) {
                throw new Error(result.error || "Erreur lors de la création");
              }
                updateMainStoreOptimistic(formationId, (data) => ({
                  ...data,
                  objectives: [...(data.objectives || []), result.data],
                }));
              console.log("✅ Objective created:", result.data);
              setLoading(false);
            } catch (error) {
              console.error("❌ Error creating objective:", error);
              setError(true, "Erreur lors de la création de l'objectif");
              setLoading(false);
              throw error;
            }
          },

          delete: async (formationId: string, objectiveId: string) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "delete-objective");
              console.log("🗑️ Deleting objective:", {
                formationId,
                objectiveId,
              });

              const result = await editService.deleteObjective(objectiveId);

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la suppression"
                );
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                objectives:
                  data.objectives?.filter(
                    (objective: any) => objective.id !== objectiveId
                  ) || [],
              }));
              console.log("✅ Objective deleted");
              setLoading(false);
            } catch (error) {
              console.error("❌ Error deleting objective:", error);
              setError(true, "Erreur lors de la suppression de l'objectif");
              setLoading(false);
              throw error;
            }
          },
        },

        // ==========================================
        // ACTIONS DOCUMENTS
        // ==========================================
        documents: {
          updateName: async (
            formationId: string,
            documentId: string,
            newName: string
          ) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "update-document-name");
              console.log("🔄 Updating document name:", {
                formationId,
                documentId,
                newName,
              });

              const result = await editService.updateDocumentName(
                documentId,
                newName
              );

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la mise à jour"
                );
              }

              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                documents:
                  data.documents?.map((document: any) =>
                    document.id === documentId
                      ? {
                          ...document,
                          name: newName,
                        
                        }
                      : document
                  ) || [],
              }));
              console.log("✅ Document name updated:", result.data);
              setLoading(false);
            } catch (error) {
              console.error("❌ Error updating document name:", error);
              setError(true, "Erreur lors de la mise à jour du nom");
              setLoading(false);
              throw error;
            }
          },

          updateDescription: async (
            formationId: string,
            documentId: string,
            newDescription: string
          ) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "update-document-description");
              console.log("🔄 Updating document description:", {
                formationId,
                documentId,
                newDescription,
              });

              const result = await editService.updateDocumentDescription(
                documentId,
                newDescription
              );
              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la mise à jour"
                );
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                documents:
                  data.documents?.map((document: any) =>
                    document.id === documentId
                      ? { ...document, description: newDescription}
                      : document
                  ) || [],
              }));
              console.log("✅ Document description updated:", result.data);
              setLoading(false);
            } catch (error) {
              console.error("❌ Error updating document description:", error);
              setError(true, "Erreur lors de la mise à jour de la description");
              setLoading(false);
              throw error;
            }
          },

          uploadFile: async (
            formationId: string,
            documentId: string,
            file: File
          ) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "upload-document-file");
              console.log("📁 Uploading document file:", {
                formationId,
                documentId,
                fileName: file.name,
                size: file.size,
              });

              const result = await editService.uploadDocumentFile(
                documentId,
                file,
                formationId
              );

              if (!result.success) {
                throw new Error(result.error || "Erreur lors de l'upload");
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                documents:
                  data.documents?.map((document: any) =>
                    document.id === documentId
                      ? { ...document, file_url: result.data?.file_url || "" }
                      : document
                  ) || [],
              }));
              console.log("✅ Document file uploaded:", result.data);
              setLoading(false);
            } catch (error) {
              console.error("❌ Error uploading document file:", error);
              setError(true, "Erreur lors de l'upload du fichier");
              setLoading(false);
              throw error;
            }
          },

          create: async (
            formationId: string,
            type: "documents" | "images" | "videos"
          ) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "create-document");
              console.log("➕ Creating new document:", { formationId, type });

              const result = await editService.createDocument(
                formationId,
                type
              );

              if (!result.success) {
                throw new Error(result.error || "Erreur lors de la création");
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                documents: [...data.documents, result.data],
              }));
              console.log("✅ Document created:", result.data);
              setLoading(false);
            } catch (error) {
              console.error("❌ Error creating document:", error);
              setError(true, "Erreur lors de la création du document");
              setLoading(false);
              throw error;
            }
          },

          delete: async (formationId: string, documentId: string) => {
            const { setLoading, setError } = get().edit;

            try {
              setLoading(true, "delete-document");
              console.log("🗑️ Deleting document:", { formationId, documentId });

              const result = await editService.deleteDocument(documentId);

              if (!result.success) {
                throw new Error(
                  result.error || "Erreur lors de la suppression"
                );
              }
              updateMainStoreOptimistic(formationId, (data) => ({
                ...data,
                documents:
                  data.documents?.filter(
                    (document: any) => document.id !== documentId
                  ) || [],
              }));
              console.log("✅ Document deleted");
              setLoading(false);
            } catch (error) {
              console.error("❌ Error deleting document:", error);
              setError(true, "Erreur lors de la suppression du document");
              setLoading(false);
              throw error;
            }
          },
        },

        // ==========================================
        // ACTIONS GÉNÉRALES D'ÉDITION
        // ==========================================
        edit: {
          setEditMode: (isEditMode: boolean) => {
            set((state) => ({ ...state, isEditMode }));
          },

          toggleEditMode: () => {
            set((state) => ({ ...state, isEditMode: !state.isEditMode }));
          },

          startEditing: (
            elementId: string,
            elementType: string,
            originalValue: unknown
          ) => {
            set((state) => ({
              ...state,
              editState: {
                isEditing: true,
                elementId,
                elementType,
                originalValue,
                currentValue: originalValue,
              },
            }));
          },

          stopEditing: () => {
            set((state) => ({
              ...state,
              editState: {
                isEditing: false,
                elementId: null,
                elementType: null,
                originalValue: null,
                currentValue: null,
              },
            }));
          },

          updateCurrentValue: (newValue: unknown) => {
            set((state) => ({
              ...state,
              editState: {
                ...state.editState,
                currentValue: newValue,
              },
            }));
          },

          cancelEditing: () => {
            set((state) => ({
              ...state,
              editState: {
                isEditing: false,
                elementId: null,
                elementType: null,
                originalValue: null,
                currentValue: null,
              },
            }));
          },

          setLoading: (isLoading: boolean, operation?: string) => {
            set((state) => ({
              ...state,
              loadingState: {
                isLoading,
                operation: isLoading ? operation || null : null,
              },
            }));
          },

          setError: (hasError: boolean, message?: string) => {
            set((state) => ({
              ...state,
              errorState: {
                hasError,
                message: hasError ? message || null : null,
              },
            }));
          },

          clearError: () => {
            set((state) => ({
              ...state,
              errorState: {
                hasError: false,
                message: null,
              },
            }));
          },

          isElementEditing: (elementId: string) => {
            const state = get();
            return (
              state.editState.isEditing &&
              state.editState.elementId === elementId
            );
          },

          getCurrentEditValue: () => {
            const state = get();
            return state.editState.currentValue;
          },

          reset: () => {
            set(initialState);
          },
        },

        // ==========================================
        // ✅ NOUVEAUX SÉLECTEURS OPTIMISÉS INTÉGRÉS
        // ==========================================
        selectors: {
          canEdit: () => {
            const state = get();
            return state.isEditMode && !state.editState.isEditing;
          },

          isElementEditing: (elementId: string) => {
            const state = get();
            return (
              state.editState.isEditing &&
              state.editState.elementId === elementId
            );
          },

          getEditingContext: () => {
            const state = get();
            return {
              isEditing: state.editState.isEditing,
              elementId: state.editState.elementId,
            };
          },

          getAllActions: () => {
            const state = get();
            return {
              formation: state.formation,
              seasons: state.seasons,
              episodes: state.episodes,
              objectives: state.objectives,
              documents: state.documents,
            };
          },
        },
      }),
      {
        name: "edition-store",
        partialize: (state) => ({
          isEditMode: state.isEditMode,
          currentFormationId: state.currentFormationId,
        }),
      }
    ),
    {
      name: "edition-store",
    }
  )
);
