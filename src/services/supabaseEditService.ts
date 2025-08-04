/* eslint-disable @typescript-eslint/no-explicit-any */
import { createClient } from "@/utils/supabase/client";
import { Tables, TablesInsert } from "../../database.types";
import { MuxService } from "./muxService";
import { Formation } from "@/types";

const supabase = createClient();

export interface SupabaseResult<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export class SupabaseEditService {
  private static instance: SupabaseEditService;
  private muxService: MuxService;

  private constructor() {
    this.muxService = MuxService.getInstance();
  }

  static getInstance(): SupabaseEditService {
    if (!SupabaseEditService.instance) {
      SupabaseEditService.instance = new SupabaseEditService();
    }
    return SupabaseEditService.instance;
  }

  // ==========================================
  // FORMATION ACTIONS
  // ==========================================
  // ==========================================
  // À AJOUTER DANS VOTRE SupabaseEditService
  // ==========================================

  async getFormationWithDetails(
    formationId: string
  ): Promise<SupabaseResult<Formation>> {
    try {
      console.log("🔍 Loading formation with details:", formationId);

      // Charger la formation avec toutes ses relations
      const { data: formation, error } = await supabase
        .from("formations")
        .select(
          `
        *,
        seasons (
          *,
          episodes (
            *
          )
        )
      `
        )
        .eq("id", formationId)
        .single();

      if (error) {
        console.error("❌ Error loading formation:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors du chargement de la formation",
        };
      }

      if (!formation) {
        return {
          success: false,
          error: "Formation not found",
          message: "Formation non trouvée",
        };
      }

      // Trier les saisons par numéro
      if (formation.seasons) {
        formation.seasons.sort((a: any, b: any) => a.number - b.number);

        // Trier les épisodes de chaque saison par numéro
        formation.seasons.forEach((season: any) => {
          if (season.episodes) {
            season.episodes.sort((a: any, b: any) => a.number - b.number);
          }
        });
      }

      console.log("✅ Formation loaded with details:", {
        formationId,
        seasonsCount: formation.seasons?.length || 0,
        episodesCount:
          formation.seasons?.reduce(
            (total: number, season: any) =>
              total + (season.episodes?.length || 0),
            0
          ) || 0,
      });

      return {
        success: true,
        data: formation as Formation,
        message: "Formation chargée avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error loading formation:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }
  // 🔧 À ajouter dans votre SupabaseEditService

  async getEpisode(
    episodeId: string
  ): Promise<SupabaseResult<Tables<"episodes">>> {
    try {
      console.log("🔍 Getting episode:", episodeId);

      const { data, error } = await supabase
        .from("episodes")
        .select("*")
        .eq("id", episodeId)
        .single();

      if (error) {
        console.error("❌ Error getting episode:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la récupération de l'épisode",
        };
      }

      if (!data) {
        return {
          success: false,
          error: "Episode not found",
          message: "Épisode non trouvé",
        };
      }

      console.log("✅ Episode retrieved:", data);

      return {
        success: true,
        data,
        message: "Épisode récupéré avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error getting episode:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }
  async updateFormationTitle(
    formationId: string,
    newTitle: string
  ): Promise<SupabaseResult<Tables<"formations">>> {
    try {
      const { data, error } = await supabase
        .from("formations")
        .update({
          title: newTitle,
          updated_at: new Date().toISOString(),
        })
        .eq("id", formationId)
        .select()
        .single();

      if (error) {
        console.error("❌ Error updating formation title:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la mise à jour du titre de la formation",
        };
      }

      return {
        success: true,
        data,
        message: "Titre de la formation mis à jour avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  async updateFormationDescription(
    formationId: string,
    newDescription: string
  ): Promise<SupabaseResult<Tables<"formations">>> {
    try {
      const { data, error } = await supabase
        .from("formations")
        .update({
          description: newDescription,
          updated_at: new Date().toISOString(),
        })
        .eq("id", formationId)
        .select()
        .single();

      if (error) {
        console.error("❌ Error updating formation description:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la mise à jour de la description",
        };
      }

      return {
        success: true,
        data,
        message: "Description de la formation mise à jour avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  // ==========================================
  // SEASON ACTIONS
  // ==========================================

  async updateSeasonTitle(
    seasonId: string,
    newTitle: string
  ): Promise<SupabaseResult<Tables<"seasons">>> {
    try {
      const { data, error } = await supabase
        .from("seasons")
        .update({
          title: newTitle,
          updated_at: new Date().toISOString(),
        })
        .eq("id", seasonId)
        .select()
        .single();

      if (error) {
        console.error("❌ Error updating season title:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la mise à jour du titre de la saison",
        };
      }

      return {
        success: true,
        data,
        message: "Titre de la saison mis à jour avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  async createSeason(
    formationId: string,
    seasonData?: Partial<TablesInsert<"seasons">>
  ): Promise<SupabaseResult<Tables<"seasons">>> {
    try {
      // Récupérer le nombre de saisons existantes pour définir le numéro
      const { count } = await supabase
        .from("seasons")
        .select("*", { count: "exact", head: true })
        .eq("formation_id", formationId);

      const seasonNumber = (count || 0) + 1;

      const newSeason: TablesInsert<"seasons"> = {
        formation_id: formationId,
        number: seasonNumber,
        title: seasonData?.title || `Saison ${seasonNumber}`,
        description: seasonData?.description || null,
        poster: seasonData?.poster || "https://picsum.photos/1920/1080",
        ...seasonData,
      };

      const { data, error } = await supabase
        .from("seasons")
        .insert(newSeason)
        .select()
        .single();

      if (error) {
        console.error("❌ Error creating season:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la création de la saison",
        };
      }

      return {
        success: true,
        data,
        message: "Saison créée avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  async deleteSeason(seasonId: string): Promise<SupabaseResult<void>> {
    try {
      // Vérifier s'il y a des épisodes associés
      const { count: episodeCount } = await supabase
        .from("episodes")
        .select("*", { count: "exact", head: true })
        .eq("season_id", seasonId);

      if (episodeCount && episodeCount > 0) {
        return {
          success: false,
          error: "Cannot delete season with episodes",
          message: "Impossible de supprimer une saison contenant des épisodes",
        };
      }

      // Supprimer les objectifs associés à la saison
      await supabase.from("objectives").delete().eq("season_id", seasonId);

      // Supprimer la saison
      const { error } = await supabase
        .from("seasons")
        .delete()
        .eq("id", seasonId);

      if (error) {
        console.error("❌ Error deleting season:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la suppression de la saison",
        };
      }

      return {
        success: true,
        message: "Saison supprimée avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  // ==========================================
  // VERSIONS DEBUG SIMPLES POUR LES MÉTHODES VIDÉO
  // ==========================================

  async updateEpisodeVideo(
    episodeId: string,
    videoFile: File
  ): Promise<SupabaseResult<Tables<"episodes">>> {
    try {
      console.log("🎬 ===== DÉBUT updateEpisodeVideo =====");
      console.log("Params:", {
        episodeId,
        fileName: videoFile.name,
        size: videoFile.size,
      });

      // 1. Validation
      const validation = this.muxService.validateVideoFile(videoFile);
      if (!validation.valid) {
        console.log("❌ Validation failed:", validation.error);
        return {
          success: false,
          error: validation.error,
          message: validation.error || "Fichier vidéo invalide",
        };
      }

      // 2. Upload Mux
      console.log("📤 Appel muxService.uploadVideo...");
      const muxResult = await this.muxService.uploadVideo(videoFile, episodeId);

      console.log("📤 Résultat muxService:", muxResult);

      if (!muxResult.success) {
        console.error("❌ Échec upload Mux:", muxResult.error);
        return {
          success: false,
          error: muxResult.error,
          message: "Erreur lors de l'upload vers Mux",
        };
      }

      // 3. Update base de données - sauvegarder seulement l'uploadId pour l'instant
      console.log("💾 Mise à jour base de données...");
      console.log("Données à sauvegarder:", {
        video_url: muxResult.streamUrl,
        mux_upload_id: muxResult.uploadId, // Sauvegarder l'uploadId
        mux_asset_id: null, // L'assetId sera mis à jour plus tard
      });

      const { data, error } = await supabase
        .from("episodes")
        .update({
          video_url: muxResult.streamUrl,
          mux_upload_id: muxResult.uploadId, // Sauvegarder l'uploadId
          mux_asset_id: null, // L'assetId sera mis à jour quand il sera disponible
          mux_status: "uploading", // Statut initial
          updated_at: new Date().toISOString(),
        })
        .eq("id", episodeId)
        .select()
        .single();

      if (error) {
        console.error("❌ Erreur base de données:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la mise à jour de l'épisode",
        };
      }

      console.log("✅ ===== updateEpisodeVideo RÉUSSI =====");
      console.log("Épisode mis à jour:", data);
      console.log(
        "⚠️ Note: L'assetId sera mis à jour quand Mux aura traité la vidéo"
      );

      return {
        success: true,
        data,
        message: "Vidéo uploadée et épisode mis à jour avec succès",
      };
    } catch (error) {
      console.error("❌ ===== ERREUR updateEpisodeVideo =====");
      console.error("Error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Erreur inattendue",
        message: "Une erreur inattendue s'est produite lors de l'upload",
      };
    }
  }

  async replaceEpisodeVideo(
    episodeId: string,
    newVideoFile: File
  ): Promise<SupabaseResult<Tables<"episodes">>> {
    try {
      console.log("🔄 ===== DÉBUT replaceEpisodeVideo =====");
      console.log("Params:", { episodeId, fileName: newVideoFile.name });

      // 1. Récupérer l'ancien asset et upload
      const { data: currentEpisode, error: fetchError } = await supabase
        .from("episodes")
        .select("mux_asset_id, mux_upload_id")
        .eq("id", episodeId)
        .single();

      if (fetchError) {
        console.error("❌ Erreur récupération épisode:", fetchError);
        return {
          success: false,
          error: fetchError.message,
          message: "Erreur lors de la récupération de l'épisode",
        };
      }

      const oldAssetId = currentEpisode?.mux_asset_id;
      const oldUploadId = currentEpisode?.mux_upload_id;
      console.log("🔍 Ancien assetId:", oldAssetId);
      console.log("🔍 Ancien uploadId:", oldUploadId);

      // 2. Upload nouvelle vidéo
      console.log("📤 Upload nouvelle vidéo...");
      const updateResult = await this.updateEpisodeVideo(
        episodeId,
        newVideoFile
      );

      if (!updateResult.success) {
        return updateResult;
      }

      // 3. Supprimer ancien asset (simple)
      if (oldAssetId) {
        console.log("🗑️ Tentative suppression ancien asset:", oldAssetId);
        try {
          await this.muxService.deleteAsset(oldAssetId);
          console.log("✅ Ancien asset supprimé");
        } catch (error) {
          console.warn("⚠️ Impossible de supprimer l'ancien asset:", error);
        }
      }

      console.log("✅ ===== replaceEpisodeVideo RÉUSSI =====");

      return {
        success: true,
        data: updateResult.data,
        message: "Vidéo remplacée avec succès",
      };
    } catch (error) {
      console.error("❌ ===== ERREUR replaceEpisodeVideo =====");
      console.error("Error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Erreur inattendue",
        message: "Une erreur inattendue s'est produite lors du remplacement",
      };
    }
  }

  async removeEpisodeVideo(
    episodeId: string
  ): Promise<SupabaseResult<Tables<"episodes">>> {
    try {
      console.log("🗑️ ===== DÉBUT removeEpisodeVideo =====");
      console.log("EpisodeId:", episodeId);

      // 1. Récupérer l'asset et upload actuels
      const { data: episode, error: fetchError } = await supabase
        .from("episodes")
        .select("mux_asset_id, mux_upload_id")
        .eq("id", episodeId)
        .single();

      if (fetchError) {
        console.error("❌ Erreur récupération épisode:", fetchError);
        return {
          success: false,
          error: fetchError.message,
          message: "Erreur lors de la récupération de l'épisode",
        };
      }

      const assetId = episode?.mux_asset_id;
      const uploadId = episode?.mux_upload_id;
      console.log("🔍 AssetId à supprimer:", assetId);
      console.log("🔍 UploadId à supprimer:", uploadId);

      // 2. Nettoyer la base de données
      const { data, error } = await supabase
        .from("episodes")
        .update({
          video_url: null,
          mux_asset_id: null,
          mux_upload_id: null, // Nettoyer aussi l'upload_id
          updated_at: new Date().toISOString(),
        })
        .eq("id", episodeId)
        .select()
        .single();

      if (error) {
        console.error("❌ Erreur suppression en base:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la suppression de la vidéo",
        };
      }

      // 3. Supprimer asset Mux
      if (assetId) {
        console.log("🗑️ Suppression asset Mux...");
        try {
          await this.muxService.deleteAsset(assetId);
          console.log("✅ Asset Mux supprimé");
        } catch (error) {
          console.warn("⚠️ Impossible de supprimer l'asset Mux:", error);
        }
      }

      console.log("✅ ===== removeEpisodeVideo RÉUSSI =====");

      return {
        success: true,
        data,
        message: "Vidéo supprimée avec succès",
      };
    } catch (error) {
      console.error("❌ ===== ERREUR removeEpisodeVideo =====");
      console.error("Error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Erreur inattendue",
        message: "Une erreur inattendue s'est produite lors de la suppression",
      };
    }
  }

  async updateEpisodeVtt(
    episodeId: string,
    vttFile: File
  ): Promise<SupabaseResult<Tables<"episodes">>> {
    try {
      console.log("📝 ===== DÉBUT updateEpisodeVtt =====");
      console.log("Params:", {
        episodeId,
        fileName: vttFile.name,
        size: vttFile.size,
      });
  
      // 1. Validation du fichier VTT
      if (vttFile.type !== 'text/vtt' && !vttFile.name.toLowerCase().endsWith('.vtt')) {
        console.log("❌ Validation failed: Not a VTT file");
        return {
          success: false,
          error: "Le fichier doit être au format VTT",
          message: "Format de fichier invalide",
        };
      }
  
      // Vérifier la taille (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB
      if (vttFile.size > maxSize) {
        return {
          success: false,
          error: "Fichier trop volumineux (max 5MB)",
          message: "Fichier trop volumineux",
        };
      }
  
      // 2. Upload vers le bucket episodes-vtt
      const fileName = `${episodeId}/chapters.vtt`;
      
      console.log("📤 Uploading VTT to storage:", fileName);
      
      const { error: uploadError } = await supabase.storage
        .from("episodes-vtt")
        .upload(fileName, vttFile, {
          cacheControl: "3600",
          upsert: true, // Remplace le fichier s'il existe
        });
  
      if (uploadError) {
        console.error("❌ Error uploading VTT:", uploadError);
        return {
          success: false,
          error: uploadError.message,
          message: "Erreur lors de l'upload du fichier VTT",
        };
      }
  
      // 3. Récupérer l'URL publique
      const { data: urlData } = supabase.storage
        .from("episodes-vtt")
        .getPublicUrl(fileName);
  
      const vttUrl = urlData.publicUrl;
      console.log("🔗 VTT public URL:", vttUrl);
  
      // 4. Mettre à jour l'épisode avec l'URL du VTT
      const { data, error } = await supabase
        .from("episodes")
        .update({
          chapters_vtt: vttUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", episodeId)
        .select()
        .single();
  
      if (error) {
        console.error("❌ Error updating episode with VTT URL:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la mise à jour de l'épisode",
        };
      }
  
      console.log("✅ ===== updateEpisodeVtt RÉUSSI =====");
      console.log("Episode updated with VTT URL:", vttUrl);
  
      return {
        success: true,
        data,
        message: "Fichier VTT uploadé et épisode mis à jour avec succès",
      };
    } catch (error) {
      console.error("❌ ===== ERREUR updateEpisodeVtt =====");
      console.error("Error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Erreur inattendue",
        message: "Une erreur inattendue s'est produite lors de l'upload du VTT",
      };
    }
  }
  
  async removeEpisodeVtt(
    episodeId: string
  ): Promise<SupabaseResult<Tables<"episodes">>> {
    try {
      console.log("🗑️ ===== DÉBUT removeEpisodeVtt =====");
      console.log("EpisodeId:", episodeId);
  
      // 1. Récupérer l'URL VTT actuelle pour connaître le chemin du fichier
      const { data: episode, error: fetchError } = await supabase
        .from("episodes")
        .select("chapters_vtt")
        .eq("id", episodeId)
        .single();
  
      if (fetchError) {
        console.error("❌ Erreur récupération épisode:", fetchError);
        return {
          success: false,
          error: fetchError.message,
          message: "Erreur lors de la récupération de l'épisode",
        };
      }
  
      // 2. Nettoyer la base de données
      const { data, error } = await supabase
        .from("episodes")
        .update({
          chapters_vtt: null,
          updated_at: new Date().toISOString(),
        })
        .eq("id", episodeId)
        .select()
        .single();
  
      if (error) {
        console.error("❌ Erreur suppression VTT en base:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la suppression du VTT",
        };
      }
  
      // 3. Supprimer le fichier du storage
      const fileName = `${episodeId}/chapters.vtt`;
      
      console.log("🗑️ Suppression fichier VTT du storage:", fileName);
      
      const { error: deleteError } = await supabase.storage
        .from("episodes-vtt")
        .remove([fileName]);
  
      if (deleteError) {
        console.warn("⚠️ Impossible de supprimer le fichier VTT du storage:", deleteError);
        // On continue même si la suppression du fichier échoue
      } else {
        console.log("✅ Fichier VTT supprimé du storage");
      }
  
      console.log("✅ ===== removeEpisodeVtt RÉUSSI =====");
  
      return {
        success: true,
        data,
        message: "Fichier VTT supprimé avec succès",
      };
    } catch (error) {
      console.error("❌ ===== ERREUR removeEpisodeVtt =====");
      console.error("Error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Erreur inattendue",
        message: "Une erreur inattendue s'est produite lors de la suppression du VTT",
      };
    }
  }

  // ==========================================
  // MÉTHODE POUR METTRE À JOUR L'ASSET ID
  // ==========================================

  async updateAssetId(
    episodeId: string,
    assetId: string
  ): Promise<SupabaseResult<Tables<"episodes">>> {
    try {
      console.log("🔄 ===== DÉBUT updateAssetId =====");
      console.log("Params:", { episodeId, assetId });

      const { data, error } = await supabase
        .from("episodes")
        .update({
          mux_asset_id: assetId,
          updated_at: new Date().toISOString(),
        })
        .eq("id", episodeId)
        .select()
        .single();

      if (error) {
        console.error("❌ Erreur mise à jour assetId:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la mise à jour de l'assetId",
        };
      }

      console.log("✅ ===== updateAssetId RÉUSSI =====");
      console.log("AssetId mis à jour:", assetId);

      return {
        success: true,
        data,
        message: "AssetId mis à jour avec succès",
      };
    } catch (error) {
      console.error("❌ ===== ERREUR updateAssetId =====");
      console.error("Error:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Erreur inattendue",
        message:
          "Une erreur inattendue s'est produite lors de la mise à jour de l'assetId",
      };
    }
  }

  async checkMuxAssetStatus(assetId: string): Promise<
    SupabaseResult<{
      status: string;
      playbackId?: string;
      ready: boolean;
    }>
  > {
    try {
      const response = await fetch(`/api/mux/asset-status?assetId=${assetId}`);

      if (!response.ok) {
        throw new Error(`Erreur vérification statut: ${response.statusText}`);
      }

      const data = await response.json();

      return {
        success: true,
        data: {
          status: data.status,
          playbackId: data.playbackId,
          ready: data.status === "ready",
        },
        message: `Statut asset: ${data.status}`,
      };
    } catch (error) {
      console.error("❌ Erreur vérification statut Mux:", error);
      return {
        success: false,
        error: error instanceof Error ? error.message : "Erreur inconnue",
        message: "Erreur lors de la vérification du statut",
      };
    }
  }

  // ==========================================
  // EPISODE ACTIONS
  // ==========================================
  async updateEpisodeTitle(
    episodeId: string,
    newTitle: string
  ): Promise<SupabaseResult<Tables<"episodes">>> {
    try {
      const { data, error } = await supabase
        .from("episodes")
        .update({
          title: newTitle,
          updated_at: new Date().toISOString(),
        })
        .eq("id", episodeId)
        .select()
        .single();

      if (error) {
        console.error("❌ Error updating episode title:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la mise à jour du titre de l'épisode",
        };
      }

      return {
        success: true,
        data,
        message: "Titre de l'épisode mis à jour avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  async updateEpisodeThumbnail(
    episodeId: string,
    thumbnailFile: File
  ): Promise<SupabaseResult<Tables<"episodes">>> {
    try {
      console.log("🖼️ Uploading episode thumbnail:", {
        episodeId,
        fileName: thumbnailFile.name,
      });

      // 1. Validation du fichier image
      if (!thumbnailFile.type.startsWith("image/")) {
        return {
          success: false,
          error: "Le fichier doit être une image",
          message: "Format de fichier invalide",
        };
      }

      // 2. Upload vers le bucket media-assets
      const fileExt = thumbnailFile.name.split(".").pop();
      const fileName = `episode-${episodeId}-${Date.now()}.${fileExt}`;
      const filePath = `thumbnails/episodes/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("media-assets")
        .upload(filePath, thumbnailFile, {
          upsert: true,
        });

      if (uploadError) {
        console.error("❌ Error uploading thumbnail:", uploadError);
        return {
          success: false,
          error: uploadError.message,
          message: "Erreur lors de l'upload de la miniature",
        };
      }

      // 3. Récupérer l'URL publique
      const {
        data: { publicUrl },
      } = supabase.storage.from("media-assets").getPublicUrl(filePath);

      // 4. Mettre à jour l'épisode avec la nouvelle URL
      const { data, error } = await supabase
        .from("episodes")
        .update({
          thumbnail: publicUrl,
          updated_at: new Date().toISOString(),
        })
        .eq("id", episodeId)
        .select()
        .single();

      if (error) {
        console.error("❌ Error updating episode with thumbnail:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la mise à jour de l'épisode",
        };
      }

      console.log("✅ Episode thumbnail updated:", publicUrl);

      return {
        success: true,
        data,
        message: "Miniature mise à jour avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  async updateEpisodeSynopsis(
    episodeId: string,
    newSynopsis: string
  ): Promise<SupabaseResult<Tables<"episodes">>> {
    try {
      const { data, error } = await supabase
        .from("episodes")
        .update({
          synopsis: newSynopsis,
          updated_at: new Date().toISOString(),
        })
        .eq("id", episodeId)
        .select()
        .single();

      if (error) {
        console.error("❌ Error updating episode synopsis:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la mise à jour de la synopsis",
        };
      }

      return {
        success: true,
        data,
        message: "Synopsis de l'épisode mise à jour avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  async createEpisode(
    seasonId: string,
    episodeData?: Partial<TablesInsert<"episodes">>
  ): Promise<SupabaseResult<Tables<"episodes">>> {
    try {
      // ✅ NOUVELLE LOGIQUE : Récupérer tous les épisodes existants pour trouver le prochain numéro
      const { data: existingEpisodes, error: fetchError } = await supabase
        .from("episodes")
        .select("number")
        .eq("season_id", seasonId)
        .order("number", { ascending: true });

      if (fetchError) {
        console.error("❌ Error fetching existing episodes:", fetchError);
        return {
          success: false,
          error: fetchError.message,
          message: "Erreur lors de la récupération des épisodes existants",
        };
      }

      // ✅ Trouver le prochain numéro disponible
      let episodeNumber = 1;

      if (existingEpisodes && existingEpisodes.length > 0) {
        // Récupérer tous les numéros existants
        const existingNumbers = existingEpisodes
          .map((ep) => ep.number)
          .sort((a, b) => a - b);

        // Trouver le premier "trou" dans la numérotation ou prendre le max + 1
        for (let i = 1; i <= existingNumbers.length + 1; i++) {
          if (!existingNumbers.includes(i)) {
            episodeNumber = i;
            break;
          }
        }

        // Si aucun trou trouvé, prendre le maximum + 1
        if (episodeNumber === 1 && existingNumbers.length > 0) {
          episodeNumber = Math.max(...existingNumbers) + 1;
        }
      }

      console.log("📊 Episode numbering:", {
        seasonId,
        existingNumbers: existingEpisodes?.map((ep) => ep.number) || [],
        nextNumber: episodeNumber,
      });

      const newEpisode: TablesInsert<"episodes"> = {
        season_id: seasonId,
        number: episodeNumber,
        title: episodeData?.title || `Épisode ${episodeNumber}`,
        synopsis: episodeData?.synopsis || "Synopsis de l'épisode ...",
        thumbnail: episodeData?.thumbnail || "https://picsum.photos/1920/1080",
        video_url: episodeData?.video_url || null,
        duration: episodeData?.duration || "00:00:00",
        progress: episodeData?.progress || "00:00:00",
        release_date: episodeData?.release_date || new Date().toISOString(),
        is_completed: episodeData?.is_completed || false,
        id_recap: episodeData?.id_recap || false,
        ...episodeData,
      };

      const { data, error } = await supabase
        .from("episodes")
        .insert(newEpisode)
        .select()
        .single();

      if (error) {
        console.error("❌ Error creating episode:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la création de l'épisode",
        };
      }

      console.log("✅ Episode created successfully:", {
        id: data.id,
        number: data.number,
        title: data.title,
        isRecap: data.id_recap,
      });

      return {
        success: true,
        data,
        message: "Épisode créé avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  async deleteEpisode(episodeId: string): Promise<SupabaseResult<void>> {
    try {
      // 1. D'abord récupérer l'asset Mux s'il existe
      const { data: episode, error: fetchError } = await supabase
        .from("episodes")
        .select("mux_asset_id")
        .eq("id", episodeId)
        .single();

      // 2. Supprimer l'asset Mux si il existe
      if (!fetchError && episode?.mux_asset_id) {
        console.log("🗑️ Suppression asset Mux avant suppression épisode");
        await this.muxService.deleteAsset(episode.mux_asset_id);
      }

      // 3. Supprimer l'épisode
      const { error } = await supabase
        .from("episodes")
        .delete()
        .eq("id", episodeId);

      if (error) {
        console.error("❌ Error deleting episode:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la suppression de l'épisode",
        };
      }

      return {
        success: true,
        message: "Épisode supprimé avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  // ==========================================
  // OBJECTIVE ACTIONS
  // ==========================================

  async updateObjectiveTitle(
    objectiveId: string,
    newTitle: string
  ): Promise<SupabaseResult<Tables<"objectives">>> {
    try {
      const { data, error } = await supabase
        .from("objectives")
        .update({
          title: newTitle,
          updated_at: new Date().toISOString(),
        })
        .eq("id", objectiveId)
        .select()
        .single();

      if (error) {
        console.error("❌ Error updating objective title:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la mise à jour du titre de l'objectif",
        };
      }

      return {
        success: true,
        data,
        message: "Titre de l'objectif mis à jour avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  async updateObjectiveDescription(
    objectiveId: string,
    newDescription: string
  ): Promise<SupabaseResult<Tables<"objectives">>> {
    try {
      const { data, error } = await supabase
        .from("objectives")
        .update({
          description: newDescription,
          updated_at: new Date().toISOString(),
        })
        .eq("id", objectiveId)
        .select()
        .single();

      if (error) {
        console.error("❌ Error updating objective description:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la mise à jour de la description",
        };
      }

      return {
        success: true,
        data,
        message: "Description de l'objectif mise à jour avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  async toggleObjective(
    objectiveId: string
  ): Promise<SupabaseResult<Tables<"objectives">>> {
    try {
      // D'abord récupérer l'état actuel
      const { data: currentData, error: fetchError } = await supabase
        .from("objectives")
        .select("is_completed")
        .eq("id", objectiveId)
        .single();

      if (fetchError) {
        console.error("❌ Error fetching objective:", fetchError);
        return {
          success: false,
          error: fetchError.message,
          message: "Erreur lors de la récupération de l'objectif",
        };
      }

      // Basculer l'état
      const { data, error } = await supabase
        .from("objectives")
        .update({
          is_completed: !currentData.is_completed,
          updated_at: new Date().toISOString(),
        })
        .eq("id", objectiveId)
        .select()
        .single();

      if (error) {
        console.error("❌ Error toggling objective:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors du changement d'état de l'objectif",
        };
      }

      return {
        success: true,
        data,
        message: `Objectif ${
          data.is_completed ? "complété" : "marqué comme non complété"
        }`,
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  async createObjective(
    formationId: string,
    seasonId?: string,
    objectiveData?: Partial<TablesInsert<"objectives">>
  ): Promise<SupabaseResult<Tables<"objectives">>> {
    try {
      // Récupérer le nombre d'objectifs existants pour définir l'ordre
      const { count } = await supabase
        .from("objectives")
        .select("*", { count: "exact", head: true })
        .eq("formation_id", formationId)
        .eq("season_id", seasonId || null);

      const orderIndex = (count || 0) + 1;

      const newObjective: TablesInsert<"objectives"> = {
        formation_id: formationId,
        season_id: seasonId || null,
        title: objectiveData?.title || `Objectif ${orderIndex}`,
        description: objectiveData?.description || null,
        is_completed: objectiveData?.is_completed || false,
        order_index: orderIndex,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...objectiveData,
      };

      const { data, error } = await supabase
        .from("objectives")
        .insert(newObjective)
        .select()
        .single();

      if (error) {
        console.error("❌ Error creating objective:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la création de l'objectif",
        };
      }

      return {
        success: true,
        data,
        message: "Objectif créé avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  async deleteObjective(objectiveId: string): Promise<SupabaseResult<void>> {
    try {
      const { error } = await supabase
        .from("objectives")
        .delete()
        .eq("id", objectiveId);

      if (error) {
        console.error("❌ Error deleting objective:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la suppression de l'objectif",
        };
      }

      return {
        success: true,
        message: "Objectif supprimé avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  // ==========================================
  // DOCUMENT ACTIONS
  // ==========================================

  async updateDocumentName(
    documentId: string,
    newName: string
  ): Promise<SupabaseResult<Tables<"documents">>> {
    try {
      const { data, error } = await supabase
        .from("documents")
        .update({
          name: newName,
          updated_at: new Date().toISOString(),
        })
        .eq("id", documentId)
        .select()
        .single();

      if (error) {
        console.error("❌ Error updating document name:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la mise à jour du nom du document",
        };
      }

      return {
        success: true,
        data,
        message: "Nom du document mis à jour avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  async updateDocumentDescription(
    documentId: string,
    newDescription: string
  ): Promise<SupabaseResult<Tables<"documents">>> {
    try {
      const { data, error } = await supabase
        .from("documents")
        .update({
          description: newDescription,
          updated_at: new Date().toISOString(),
        })
        .eq("id", documentId)
        .select()
        .single();

      if (error) {
        console.error("❌ Error updating document description:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la mise à jour de la description",
        };
      }

      return {
        success: true,
        data,
        message: "Description du document mise à jour avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  async uploadDocumentFile(
    documentId: string,
    file: File,
    formationId: string
  ): Promise<SupabaseResult<Tables<"documents">>> {
    try {
      console.log("📁 Uploading document file:", {
        documentId,
        fileName: file.name,
        formationId,
      });

      // Upload du fichier vers le bucket formation-documents
      const fileExt = file.name.split(".").pop();
      const fileName = `${documentId}.${fileExt}`;
      const filePath = `formations/${formationId}/documents/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from("formation-documents") // ✅ Utilisation du bon bucket
        .upload(filePath, file, {
          cacheControl: "3600",
          upsert: true,
        });

      if (uploadError) {
        console.error("❌ Error uploading file:", uploadError);
        return {
          success: false,
          error: uploadError.message,
          message: "Erreur lors de l'upload du fichier",
        };
      }

      // Récupérer l'URL publique
      const {
        data: { publicUrl },
      } = supabase.storage.from("formation-documents").getPublicUrl(filePath);

      // Mettre à jour le document avec les informations du fichier
      const { data, error } = await supabase
        .from("documents")
        .update({
          file_url: publicUrl,
          file_type: file.type,
          file_size: file.size,
          updated_at: new Date().toISOString(),
        })
        .eq("id", documentId)
        .select()
        .single();

      if (error) {
        console.error("❌ Error updating document with file info:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la mise à jour du document",
        };
      }

      return {
        success: true,
        data,
        message: "Fichier uploadé avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  async createDocument(
    formationId: string,
    type: "documents" | "images" | "videos",
    documentData?: Partial<TablesInsert<"documents">>
  ): Promise<SupabaseResult<Tables<"documents">>> {
    try {
      // Récupérer le nombre de documents existants pour définir l'ordre
      const { count } = await supabase
        .from("documents")
        .select("*", { count: "exact", head: true })
        .eq("formation_id", formationId);

      const orderIndex = (count || 0) + 1;

      const newDocument: TablesInsert<"documents"> = {
        formation_id: formationId,
        name: documentData?.name || `Nouveau document ${orderIndex}`,
        description: documentData?.description || null,
        file_type: documentData?.file_type || null,
        file_url: documentData?.file_url || null,
        file_size: documentData?.file_size || null,
        order_index: orderIndex,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        ...documentData,
      };

      const { data, error } = await supabase
        .from("documents")
        .insert(newDocument)
        .select()
        .single();

      if (error) {
        console.error("❌ Error creating document:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la création du document",
        };
      }

      return {
        success: true,
        data,
        message: "Document créé avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }

  async deleteDocument(documentId: string): Promise<SupabaseResult<void>> {
    try {
      // D'abord récupérer les informations du document pour supprimer le fichier
      const { data: document, error: fetchError } = await supabase
        .from("documents")
        .select("file_url, formation_id")
        .eq("id", documentId)
        .single();

      if (fetchError) {
        console.error("❌ Error fetching document:", fetchError);
        return {
          success: false,
          error: fetchError.message,
          message: "Erreur lors de la récupération du document",
        };
      }

      // Supprimer le fichier du storage si il existe
      if (document?.file_url) {
        const filePath = document.file_url.split("/").slice(-4).join("/"); // formations/id/documents/file
        await supabase.storage
          .from("formation-documents") // ✅ Utilisation du bon bucket
          .remove([filePath]);
      }

      // Supprimer le document de la base de données
      const { error } = await supabase
        .from("documents")
        .delete()
        .eq("id", documentId);

      if (error) {
        console.error("❌ Error deleting document:", error);
        return {
          success: false,
          error: error.message,
          message: "Erreur lors de la suppression du document",
        };
      }

      return {
        success: true,
        message: "Document supprimé avec succès",
      };
    } catch (error) {
      console.error("❌ Unexpected error:", error);
      return {
        success: false,
        error: "Erreur inattendue",
        message: "Une erreur inattendue s'est produite",
      };
    }
  }
}
