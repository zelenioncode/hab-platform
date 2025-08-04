/* eslint-disable @typescript-eslint/no-explicit-any */
/**
 * SERVICE SUPABASE POUR LES DONNÉES DE PAGE
 * 
 * Service pour récupérer les données de page depuis Supabase
 * Remplace l'utilisation du fichier formations.json
 */

import { createClient } from '@/utils/supabase/server';
import { FormationsUnifiedPlayerData } from '@/types';

// ==========================================
// FONCTIONS DE RÉCUPÉRATION
// ==========================================

/**
 * Récupère les données de page pour une formation et un épisode spécifiques
 * Remplace la fonction getPageData qui lisait le fichier JSON
 */
export async function getPageData(videoid: string, formation: string): Promise<FormationsUnifiedPlayerData> {
  try {
    console.log("getPageData - formation:", formation, "videoid:", videoid);
    
    const supabase = await createClient();
    
    // Récupérer la formation
    const { data: formationData, error: formationError } = await supabase
      .from('formations')
      .select('*')
      .eq('id', formation)
      .single();
    
    if (formationError || !formationData) {
      throw new Error(`Formation "${formation}" non trouvée dans la base de données`);
    }
    
    // Récupérer les saisons avec leurs épisodes
    const { data: seasons, error: seasonsError } = await supabase
      .from('seasons')
      .select(`
        *,
        episodes(*)
      `)
      .eq('formation_id', formation)
      .order('number', { ascending: true });
    
    if (seasonsError) {
      throw new Error('Erreur lors de la récupération des saisons');
    }
    
    // Récupérer les objectifs
    const { data: objectives, error: objectivesError } = await supabase
      .from('objectives')
      .select('*')
      .eq('formation_id', formation)
      .order('order_index', { ascending: true });
    
    if (objectivesError) {
      throw new Error('Erreur lors de la récupération des objectifs');
    }
    
    // Récupérer les documents
    const { data: documents, error: documentsError } = await supabase
      .from('documents')
      .select('*')
      .eq('formation_id', formation)
      .order('order_index', { ascending: true });
    
    if (documentsError) {
      throw new Error('Erreur lors de la récupération des documents');
    }
    
    // Traiter les saisons et épisodes
    const processedSeasons = (seasons || []).map((season: any) => ({
      id: season.id,
      number: season.number,
      title: season.title,
      description: season.description,
      poster: season.poster,
      episodes: (season.episodes || []).map((episode: any) => ({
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
        chapters_vtt: episode.chapters_vtt
      }))
    }));
    
    // Gérer le currentPlayback selon le videoid
    let currentPlayback = {
      seasonNumber: 1,
      episodeNumber: 1,
      currentTime: 0,
      episodeId: ''
    };
    
    if (videoid === "video") {
      // Utiliser le premier épisode de la première saison
      if (processedSeasons.length > 0 && processedSeasons[0].episodes.length > 0) {
        const firstSeason = processedSeasons[0];
        const firstEpisode = firstSeason.episodes[0];
        currentPlayback = {
          seasonNumber: firstSeason.number,
          episodeNumber: firstEpisode.number,
          currentTime: 0,
          episodeId: firstEpisode.id
        };
      }
    } else {
      // Rechercher l'épisode spécifique
      let foundEpisode = null;
      let foundSeason = null;
      
      for (const season of processedSeasons) {
        const episode = season.episodes.find((ep: any) => ep.id === videoid);
        if (episode) {
          foundEpisode = episode;
          foundSeason = season;
          break;
        }
      }
      
      if (foundEpisode && foundSeason) {
        currentPlayback = {
          seasonNumber: foundSeason.number,
          episodeNumber: foundEpisode.number,
          currentTime: 0,
          episodeId: foundEpisode.id
        };
      } else {
        // Fallback vers le premier épisode
        if (processedSeasons.length > 0 && processedSeasons[0].episodes.length > 0) {
          const firstSeason = processedSeasons[0];
          const firstEpisode = firstSeason.episodes[0];
          currentPlayback = {
            seasonNumber: firstSeason.number,
            episodeNumber: firstEpisode.number,
            currentTime: 0,
            episodeId: firstEpisode.id
          };
        }
      }
    }
    
    // Construire l'objet de formation unifié
    const unifiedData: FormationsUnifiedPlayerData = {
      id: formationData.id,
      title: formationData.title,
      description: formationData.description,
      poster: formationData.poster,
      backdrop: formationData.poster, // Utiliser le poster comme backdrop
      currentPlayback,
      seasons: processedSeasons,
      objectives: (objectives || []).map(objective => ({
        id: objective.id,
        title: objective.title,
        description: objective.description,
        isCompleted: objective.is_completed,
        season_id: objective.season_id,
        formation_id: objective.formation_id,
        order_index: objective.order_index
      })),
      documents: (documents || []).map(document => ({
        id: document.id,
        name: document.name,
        description: document.description,
        type: 'documents',
        downloadUrl: document.file_url
      }))
    };
    
    console.log("getPageData - données récupérées avec succès pour:", formation);
    console.log("CurrentPlayback final:", currentPlayback);
    return unifiedData;
    
  } catch (error) {
    console.error('Erreur lors de la récupération des données:', error);
    throw error;
  }
}

/**
 * Récupère les données de formation pour la génération statique
 */
export async function getFormationForStaticGeneration(formationId: string): Promise<FormationsUnifiedPlayerData> {
  try {
    const supabase = await createClient();
    
    // Récupérer la formation avec toutes ses données en une seule requête
    const { data: formation, error } = await supabase
      .rpc('get_formation_with_data', {
        formation_uuid: formationId
      });
    
    if (error || !formation) {
      throw new Error(`Formation "${formationId}" non trouvée`);
    }
    
    // Transformer les données au format attendu
    const unifiedData: FormationsUnifiedPlayerData = {
      id: formation.id,
      title: formation.title,
      description: formation.description,
      poster: formation.poster,
      backdrop: formation.poster,
      currentPlayback: {
        seasonNumber: formation.seasons?.[0]?.number || 1,
        episodeNumber: formation.seasons?.[0]?.episodes?.[0]?.number || 1,
        currentTime: 0,
        episodeId: formation.seasons?.[0]?.episodes?.[0]?.id || ''
      },
      seasons: formation.seasons || [],
      objectives: formation.objectives || [],
      documents: formation.documents || []
    };
    
    return unifiedData;
    
  } catch (error) {
    console.error('Erreur getFormationForStaticGeneration:', error);
    throw error;
  }
}

/**
 * Récupère tous les IDs de formation pour la génération statique
 */
export async function getAllFormationIdsForStaticGeneration(): Promise<string[]> {
  try {
    const supabase = await createClient();
    
    const { data, error } = await supabase
      .from('formations')
      .select('id');
    
    if (error) {
      throw error;
    }
    
    return data?.map(formation => formation.id) || [];
    
  } catch (error) {
    console.error('Erreur getAllFormationIdsForStaticGeneration:', error);
    return [];
  }
}

/**
 * Récupère tous les IDs d'épisodes pour la génération statique
 */
export async function getAllEpisodeIdsForStaticGeneration(): Promise<Array<{ formationId: string; episodeId: string }>> {
  try {
    const supabase = await createClient();
    
    const { data, error } = await supabase
      .from('episodes')
      .select(`
        id,
        seasons!inner(
          formation_id
        )
      `);
    
    if (error) {
      throw error;
    }
    
    return data?.map((episode, idx) => ({
      formationId: episode.seasons[idx].formation_id,
      episodeId: episode.id || ''   
    })) || [];
    
  } catch (error) {
    console.error('Erreur getAllEpisodeIdsForStaticGeneration:', error);
    return [];
  }
} 