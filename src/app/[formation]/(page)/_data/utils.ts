import { data, FormationData, getFormationBySlug, getAllFormations, getAllSlugs } from './data';
import { HeroSectionContent } from '@/components/page/hero-section-formation-en-ligne';

// Fonction pour récupérer les données d'une formation par slug
export async function getFormationData(slug: string) {
  try {
    // Récupérer la formation depuis les données locales
    const formation = getFormationBySlug(slug);
    
    if (!formation) {
      return {
        formation: null,
        formationEnLigne: null,
        variant: null
      };
    }

    // Déterminer le variant basé sur le slug
    let variant: "microshading" | "candylips" | "rousseur" | "eyeliner" = "microshading";
    
    if (slug.includes("candylips")) {
      variant = "candylips";
    } else if (slug.includes("eyeliner")) {
      variant = "eyeliner";
    } else if (slug.includes("rousseur") || slug.includes("taches-de-rousseur")) {
      variant = "rousseur";
    }

    return {
      formation: null, // Pas de formation en présentiel pour ce projet
      formationEnLigne: formation,
      variant
    };
  } catch (error) {
    console.error('Erreur lors de la récupération des données de formation:', error);
    return {
      formation: null,
      formationEnLigne: null,
      variant: null
    };
  }
}

// Fonction pour récupérer tous les slugs pour la génération statique
export async function getAllFormationsForSSG() {
  try {
    const allSlugs = getAllSlugs();
    return { allSlugs };
  } catch (error) {
    console.error('Erreur lors de la récupération des slugs:', error);
    return { allSlugs: [] };
  }
}

// Fonction pour mapper les données de formation en ligne pour SSG
export function mapFormationsEnLigneDataForSSG(formation: FormationData) {
  // Mapper les données pour correspondre à l'interface HeroSectionContent
  const heroContent: HeroSectionContent = {
    title: formation.hero.title,
    description: formation.hero.description,
    buttons: formation.hero.buttons,
    socialProof: formation.hero.socialProof ? {
      type: "trustpilot",
      model: "note-avis",
      rating: formation.hero.socialProof.rating,
      reviewCount: 154,
      dark: true,
      className: "text-xs sm:text-sm"
    } : undefined,
    video: formation.hero.video,
    liste: formation.hero.liste
  };

  return {
    hero: heroContent,
    meta: formation.meta,
    title: formation.title,
    condition: formation.condition,
    variant: formation.variant
  };
}

// Fonction utilitaire pour construire l'URL des médias
export function getMediaUrl(imagePath: string): string {
  // Si c'est déjà une URL complète, la retourner
  if (imagePath.startsWith('http')) {
    return imagePath;
  }
  
  // Sinon, construire l'URL avec le domaine de base
  const baseUrl = process.env.NEXT_PUBLIC_CANONICAL || 'https://habibamed.com';
  return `${baseUrl}${imagePath}`;
}

// Fonction pour valider les données de formation
export function validateFormationData(formation: FormationData): boolean {
  return !!(
    formation.slug &&
    formation.title &&
    formation.hero &&
    formation.hero.title &&
    formation.hero.description &&
    formation.hero.buttons &&
    formation.hero.video &&
    formation.meta
  );
}

// Fonction pour récupérer les formations par variant
export function getFormationsByVariant(variant: "microshading" | "candylips" | "rousseur" | "eyeliner") {
  return getAllFormations().filter(formation => formation.variant === variant);
}

// Fonction pour récupérer les formations en ligne uniquement
export function getFormationsEnLigne() {
  return getAllFormations().filter(formation => formation.condition === "en ligne");
} 