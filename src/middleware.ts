import { NextRequest, NextResponse } from 'next/server';
import { getFormationBySlug } from '@/services/supabaseService';

// Type pour les données reçues
interface FormationPlaybackData {
  currentPlayback: {
    seasonNumber: number;
    episodeNumber: number;
    currentTime: number;
  };
  seasons: {
    number: number;
    episodes: {
      id: string;
      number: number;
    }[];
  }[];
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  console.log('🔍 Middleware vérifie:', pathname);

  // Vérifier si l'URL correspond au pattern [formation]/videos
  const videosMatch = pathname.match(/^\/([^\/]+)\/videos$/);
  
  if (videosMatch) {
    const formationSlug = videosMatch[1];
    
    console.log('🎯 Middleware intercepté:', formationSlug, '/videos');
    
    try {
      // Appel direct de la fonction au lieu d'un fetch HTTP
      console.log('🔍 Appel direct getFormationBySlug pour:', formationSlug);
      
      const formationData = await getFormationBySlug(formationSlug);

      if (!formationData) {
        console.log('❌ Formation non trouvée:', formationSlug);
        // Si formation non trouvée, laisser passer pour gérer 404 ailleurs
        return NextResponse.next();
      }

      console.log('📊 CurrentPlayback reçu:', formationData.currentPlayback);

      const { currentPlayback, seasons } = formationData;
      
      // Trouver la saison correspondante au currentPlayback
      const targetSeason = seasons.find(season => season.number === currentPlayback.seasonNumber);
      
      if (!targetSeason) {
        console.log('❌ Saison non trouvée:', currentPlayback.seasonNumber);
        // Fallback vers le premier épisode de la première saison
        if (seasons.length > 0 && seasons[0].episodes.length > 0) {
          const firstEpisode = seasons[0].episodes[0];
          console.log('🔄 Redirection fallback vers:', firstEpisode.id);
          const redirectUrl = new URL(`/${formationSlug}/${firstEpisode.id}`, request.url);
          return NextResponse.redirect(redirectUrl);
        }
        return NextResponse.next();
      }

      // Trouver l'épisode correspondant au currentPlayback
      const targetEpisode = targetSeason.episodes.find(episode => episode.number === currentPlayback.episodeNumber);
      
      if (!targetEpisode) {
        console.log('❌ Épisode non trouvé:', currentPlayback.episodeNumber);
        // Fallback vers le premier épisode de la saison trouvée
        if (targetSeason.episodes.length > 0) {
          const firstEpisode = targetSeason.episodes[0];
          console.log('🔄 Redirection fallback vers premier épisode de la saison:', firstEpisode.id);
          const redirectUrl = new URL(`/${formationSlug}/${firstEpisode.id}`, request.url);
          return NextResponse.redirect(redirectUrl);
        }
        return NextResponse.next();
      }

      // Rediriger vers l'épisode correspondant au currentPlayback
      console.log('✅ Redirection vers épisode courant:', targetEpisode.id);
      console.log(`📍 Saison ${currentPlayback.seasonNumber} - Épisode ${currentPlayback.episodeNumber}`);
      
      const redirectUrl = new URL(`/${formationSlug}/${targetEpisode.id}`, request.url);
      console.log('🌍 URL de redirection finale:', redirectUrl.toString());
      
      return NextResponse.redirect(redirectUrl);

    } catch (error) {
      console.error('❌ Erreur dans middleware:', error);
      // En cas d'erreur, laisser passer la requête
      return NextResponse.next();
    }
  }

  // Pour toutes les autres routes, laisser passer
  return NextResponse.next();
}

// Configuration du matcher pour optimiser les performances
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (images, etc.)
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.).*)',
  ],
};