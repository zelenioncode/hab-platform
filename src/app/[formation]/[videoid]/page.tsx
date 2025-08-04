import { FormationsUnifiedPlayerData } from '@/types';
import SwitcherMode from './_client/switcherMode';
import { getFormationBySlug } from '@/services/supabaseService';

// Interface pour les params qui sont maintenant une Promise dans Next.js 15
interface PlayerPageProps {
  params: Promise<{
    formation: string;
    videoid: string;
  }>
}

// Fonction pour obtenir les données de la page
async function getPageData(formationSlug: string): Promise<FormationsUnifiedPlayerData> {
  const videoData = await getFormationBySlug(formationSlug);

  if (!videoData) {
    throw new Error(`Formation "${formationSlug}" non trouvée`);
  }

  return videoData;
}


export default async function PlayerPage({ params }: PlayerPageProps) {
  const { videoid, formation } = await params;

  console.log("Player page - videoid:", videoid, "formation:", formation);

  // Récupérer les données de la formation
  const pageData = await getPageData(formation);
  
  if (!pageData) {
    return (
      <div className="bg-netflix-black w-screen h-screen flex items-center justify-center">
        <div className="text-white text-xl">Formation non trouvée</div>
      </div>
    );
  }

  // Trouver l'épisode correspondant au videoid
  let currentEpisode = null;
  let seasonIndex = -1;
  let episodeIndex = -1;

  for (let sIndex = 0; sIndex < pageData.seasons.length; sIndex++) {
    const foundEpisodeIndex = pageData.seasons[sIndex].episodes.findIndex(
      episode => episode.id === videoid
    );

    if (foundEpisodeIndex !== -1) {
      currentEpisode = pageData.seasons[sIndex].episodes[foundEpisodeIndex];
      seasonIndex = sIndex;
      episodeIndex = foundEpisodeIndex;
      break;
    }
  }

  // Page d'erreur 404 si l'épisode n'existe pas
  if (!currentEpisode) {
    return (
      <div className="bg-netflix-black w-screen h-screen flex items-center justify-center overflow-hidden">
        <div className="text-white text-xl">Épisode non trouvé</div>
      </div>
    );
  }

  return (
    <div className="bg-netflix-black w-screen h-screen overflow-hidden">
      <SwitcherMode
        data={pageData}
        currentEpisodeId={videoid}
        initialSeasonIndex={seasonIndex}
        initialEpisodeIndex={episodeIndex}
        className="overflow-hidden h-screen w-screen"
        hotkeys={true}
        defaultSubtitles={false}
      />
    </div>
  );
}