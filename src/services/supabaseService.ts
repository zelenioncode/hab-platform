import { createClient } from "@/utils/supabase/server";
import { FormationsUnifiedPlayerData } from "@/types";


export async function formationExists(formationId: string): Promise<boolean> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase
      .from("formations")
      .select("id")
      .eq("id", formationId)
      .single();

    return !error && !!data;
  } catch (error) {
    console.error("❌ Erreur formationExists:", error);
    return false;
  }
}

export async function getAllFormationIds(): Promise<string[]> {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase.from("formations").select("id");

    if (error) {
      throw error;
    }

    return data?.map((formation) => formation.id) || [];
  } catch (error) {
    console.error("❌ Erreur getAllFormationIds:", error);
    return [];
  }
}

export async function getAllFormations(): Promise<
  FormationsUnifiedPlayerData[]
> {
  try {
    const supabase = await createClient();

    console.log("🔍 Récupération de toutes les formations...");

    // Récupérer toutes les formations
    const { data: formations, error: formationsError } = await supabase
      .from("formations")
      .select("*")
      .order("created_at", { ascending: true });

    if (formationsError) {
      console.error("❌ Erreur récupération formations:", formationsError);
      throw new Error("Erreur lors de la récupération des formations");
    }

    if (!formations || formations.length === 0) {
      console.log("⚠️ Aucune formation trouvée");
      return [];
    }

    console.log(`✅ ${formations.length} formations trouvées`);

    // Pour chaque formation, récupérer les données complètes
    const formationsWithData = await Promise.all(
      formations.map(async (formation) => {
        return await getFormationBySlug(formation.slug);
      })
    );
    console.log(formationsWithData);
    

    return formationsWithData.filter((formation): formation is FormationsUnifiedPlayerData => 
      formation !== null
    );
  } catch (error) {
    console.error("❌ Erreur getAllFormations:", error);
    throw error;
  }
}

export async function getFormationBySlug(
  slug: string
): Promise<FormationsUnifiedPlayerData | null> {
  try {
    console.log('🔍 getFormationBySlug appelé avec slug:', slug);
    const supabase = await createClient();

    const { data: formation, error: formationError } = await supabase
      .from('formations')
      .select('*')
      .eq('url', slug)
      .single();

    if (formationError || !formation) {
      console.error("❌ Formation not found or error:", formationError);
      return null;
    }

    const formationId = formation.id;
    console.log('✅ Formation trouvée, ID:', formationId);

    const { data: seasons, error: seasonsError } = await supabase
      .from("seasons")
      .select("*")
      .eq("formation_id", formationId)
      .order("number", { ascending: true });

    if (seasonsError) {
      console.error("❌ Erreur récupération saisons:", seasonsError);
      throw new Error("Erreur lors de la récupération des saisons");
    }

    const { data: objectives, error: objectivesError } = await supabase
      .from("objectives")
      .select("*")
      .eq("formation_id", formationId)
      .order("order_index", { ascending: true });

    if (objectivesError) {
      console.error("❌ Erreur récupération objectifs:", objectivesError);
      throw new Error("Erreur lors de la récupération des objectifs");
    }

    const { data: documents, error: documentsError } = await supabase
      .from("documents")
      .select("*")
      .eq("formation_id", formationId)
      .order("order_index", { ascending: true });

    if (documentsError) {
      console.error("❌ Erreur récupération documents:", documentsError);
      throw new Error("Erreur lors de la récupération des documents");
    }

    const seasonsWithEpisodes = await Promise.all(
      (seasons || []).map(async (season) => {
        const { data: episodes, error: episodesError } = await supabase
          .from("episodes")
          .select("*")
          .eq("season_id", season.id)
          .order("number", { ascending: true });

        if (episodesError) {
          console.error("❌ Erreur récupération épisodes:", episodesError);
          throw new Error("Erreur lors de la récupération des épisodes");
        }

        return {
          id: season.id,
          number: season.number,
          title: season.title,
          description: season.description,
          poster: season.poster,
          episodes: (episodes || []).map((episode) => ({
            id: episode.id,
            number: episode.number,
            title: episode.title,
            synopsis: episode.synopsis,
            duration: episode.duration,
            thumbnail: episode.thumbnail,
            videoUrl: episode.video_url,
            progress: episode.progress,
            releaseDate: episode.release_date,
            isCompleted: episode.is_completed,
            idRecap: episode.id_recap,
            chapters_vtt: episode.chapters_vtt,
          })),
        };
      })
    );

    let currentPlayback = {
      seasonNumber: 1,
      episodeNumber: 1,
      currentTime: 0,
      episodeId: "",
    };

    if (
      seasonsWithEpisodes.length > 0 &&
      seasonsWithEpisodes[0].episodes.length > 0
    ) {
      const firstSeason = seasonsWithEpisodes[0];
      const firstEpisode = firstSeason.episodes[0];
      currentPlayback = {
        seasonNumber: firstSeason.number,
        episodeNumber: firstEpisode.number,
        currentTime: firstEpisode.progress,
        episodeId: firstEpisode.id,
      };
    }

    const unifiedData: FormationsUnifiedPlayerData = {
      id: formation.id,
      title: formation.title,
      description: formation.description,
      poster: formation.poster,
      backdrop: formation.poster,
      currentPlayback,
      seasons: seasonsWithEpisodes,
      objectives: (objectives || []).map((objective) => ({
        id: objective.id,
        title: objective.title,
        description: objective.description,
        isCompleted: objective.is_completed,
        season_id: objective.season_id,
        formation_id: objective.formation_id,
      })),
      documents: (documents || []).map((document) => ({
        id: document.id,
        name: document.name,
        description: document.description,
        type: "documents",
        downloadUrl: document.file_url,
      })),
    };

    console.log(`✅ Formation "${formation.title}" récupérée avec succès`);
    return unifiedData;
  } catch (error) {
    console.error("Error fetching formation by slug:", error);
    return null;
  }
}
