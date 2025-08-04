import { SocialsProofProps } from "@/components/page/primitives/socials-proof";

// Types pour les données de formation
export interface FormationData {
  slug: string;
  title: string;
  condition: "en ligne";
  variant: "microshading" | "candylips" | "rousseur" | "eyeliner";
  hero: {
    title: {
      main: string;
      highlight: string;
    };
    description: string;
    buttons: {
      primary: { label: string; href?: string };
    };
    socialProof?: SocialsProofProps;
    video: {
      src: string;
      alt: string;
      previewUrl: string;
      text: string;
      subtext: string;
      playbackId?: string;
    };
    liste: {
      title: string;
      description: string;
    }[];
  };
  meta: {
    title: string;
    description: string;
    image?: string;
  };
}

// Données des formations en ligne
export const data: FormationData[] = [
  {
    slug: "formation-en-ligne-microshading",
    title: "Formation Microshading en Ligne",
    condition: "en ligne",
    variant: "microshading",
    hero: {
      title: {
        main: "Forrmation Microshading &",
        highlight: "Tatouage des sourcils"
      },
      description: "Tu vas apprendre à tatouer des sourcils nets, équilibrés et pro. Je t’explique tout ce que j’aurais voulu comprendre au début. Ça te donne confiance, les clientes adorent, ton agenda se remplit. Et je reste dispo sur WhatsApp pour t’aider, corriger, te guider.",
      buttons: {
        primary: { 
          label: "Continuer ma formation", 
          href: "/formation-en-ligne-microshading/videos" 
        }
      },
      socialProof: {
        type: "trustpilot",
        model: "note-avis",
        rating: 5,
        reviewCount: 154,
        dark: true,
        className: "text-xs sm:text-sm"
      },
      video: {
        src: "/videos/video-test.mp4",
        alt: "Prévisualisation formation microshading",
        previewUrl: "/assets/cards/microshading-ligne.png",
        text: "Découvrez notre formation",
        subtext: "Voir la vidéo de présentation"
      },
      liste: [
        {
          title: "Techniques de base",
          description: "Apprentissage des fondamentaux du microshading"
        },
        {
          title: "Pigments et couleurs",
          description: "Choix des pigments adaptés à chaque client"
        },
        {
          title: "Techniques avancées",
          description: "Maîtrise des effets 3D et des dégradés"
        },
        {
          title: "Certification",
          description: "Diplôme reconnu dans le secteur"
        }
      ]
    },
    meta: {
      title: "Formation Microshading en Ligne - Habiba Med",
      description: "Formation complète en microshading en ligne. Apprenez les techniques professionnelles depuis chez vous avec notre méthode éprouvée.",
      image: "/images/microshading-formation.jpg"
    }
  },
  {
    slug: "formation-en-ligne-candylips",
    title: "Formation Candy Lips en Ligne",
    condition: "en ligne",
    variant: "candylips",
    hero: {
      title: {
        main: "Formation Candy Lips &",
        highlight: "Tatouage des lèvres"
      },
      description: "Je te montre comment réussir des lèvres précises, lumineuses, sans débordement. Tu comprends la logique, tu prends confiance et tu attires des clientes satisfaites. Je te livre tous mes secrets, et je suis dispo sur WhatsApp pour te suivre et t’aider.",
      buttons: {
        primary: { 
          label: "Continuer ma formation", 
          href: "/formation-en-ligne-candylips/videos" 
        }
      },
      socialProof: {
        type: "trustpilot",
        model: "note-avis",
        rating: 5,
        reviewCount: 154,
        dark: true,
        className: "text-xs sm:text-sm"
      },
      video: {
        src: "/videos/video-test.mp4",
        alt: "Prévisualisation formation candy lips",
        previewUrl: "/assets/cards/candylips-ligne.png",
        text: "Voir la formation",
        subtext: "Démonstration en direct"
      },
      liste: [
        {
          title: "Anatomie des lèvres",
          description: "Comprendre la structure et les contours"
        },
        {
          title: "Techniques Candy Lips",
          description: "Maîtrise des effets volumétriques"
        },
        {
          title: "Couleurs et pigments",
          description: "Sélection des teintes naturelles"
        },
        {
          title: "Suivi post-traitement",
          description: "Accompagnement client complet"
        }
      ]
    },
    meta: {
      title: "Formation Candy Lips en Ligne - Habiba Med",
      description: "Formation spécialisée en maquillage permanent des lèvres. Apprenez les techniques Candy Lips pour des résultats naturels et durables.",
      image: "/images/candylips-formation.jpg"
    }
  },
  {
    slug: "formation-en-ligne-eyeliner",
    title: "Formation Eyeliner Permanent en Ligne",
    condition: "en ligne",
    variant: "eyeliner",
    hero: {
      title: {
        main: "Formation Eyeliner &",
        highlight: "Tatouage Ras de Cils"
      },
      description: "Tu sauras poser un eyeliner net, droit, sans stress, dès la première cliente. Je t’apprends à corriger, structurer, assurer un vrai rendu pro. Les filles seront ravies, ton planning va suivre. Et je suis sur WhatsApp pour t’accompagner en direct.",
      buttons: {
        primary: { 
          label: "Continuer ma formation", 
          href: "/formation-en-ligne-eyeliner/videos" 
        }
      },
      socialProof: {
        type: "trustpilot",
        model: "note-avis",
        rating: 5,
        reviewCount: 154,
        dark: true,
        className: "text-xs sm:text-sm"
      },
      video: {
        src: "/videos/video-test.mp4",
        alt: "Prévisualisation formation eyeliner",
        previewUrl: "/assets/cards/eyeliner-ligne.png",
        text: "Découvrir la formation",
        subtext: "Voir les résultats"
      },
      liste: [
        {
          title: "Techniques de base",
          description: "Fondamentaux de l'eyeliner permanent"
        },
        {
          title: "Styles et formes",
          description: "Création de regards personnalisés"
        },
        {
          title: "Techniques avancées",
          description: "Effets spéciaux et dégradés"
        },
        {
          title: "Sécurité et hygiène",
          description: "Protocoles professionnels"
        }
      ]
    },
    meta: {
      title: "Formation Eyeliner Permanent en Ligne - Habiba Med",
      description: "Formation complète en eyeliner permanent. Maîtrisez les techniques pour créer des regards magnifiques et durables.",
      image: "/images/eyeliner-formation.jpg"
    }
  },
  {
    slug: "formation-en-ligne-taches-de-rousseur",
    title: "Formation Taches de Rousseur en Ligne",
    condition: "en ligne",
    variant: "rousseur",
    hero: {
      title: {
        main: "Forrmation Tatouage des",
        highlight: "Taches de Rousseur"
      },
      description: "Je t’apprends à créer un effet naturel, crédible, qui sublime chaque visage. Tu gagnes en précision, tu sais doser, tu travailles avec assurance. Résultat : des clientes heureuses, et je reste dispo sur WhatsApp pour suivre tes essais et t’aider à progresser. ",
      buttons: {
        primary: { 
          label: "Continuer ma formation", 
          href: "/formation-en-ligne-taches-de-rousseur/videos" 
        }
      },
      socialProof: {
        type: "trustpilot",
        model: "note-avis",
        rating: 5,
        reviewCount: 154,
        dark: true,
        className: "text-xs sm:text-sm"
      },
      video: {
        src: "/videos/video-test.mp4",
        alt: "Prévisualisation formation taches de rousseur",
        previewUrl: "/assets/cards/rousseur-ligne.png",
        text: "Voir la formation",
        subtext: "Démonstration technique"
      },
      liste: [
        {
          title: "Techniques de placement",
          description: "Positionnement naturel des taches"
        },
        {
          title: "Couleurs et pigments",
          description: "Sélection des teintes réalistes"
        },
        {
          title: "Effets personnalisés",
          description: "Création de motifs uniques"
        },
        {
          title: "Maintenance",
          description: "Conseils de suivi client"
        }
      ]
    },
    meta: {
      title: "Formation Taches de Rousseur en Ligne - Habiba Med",
      description: "Formation spécialisée en tatouage de taches de rousseur. Apprenez à créer des effets naturels et personnalisés.",
      image: "/images/rousseur-formation.jpg"
    }
  }
];

// Fonction pour récupérer une formation par slug
export function getFormationBySlug(slug: string): FormationData | undefined {
  return data.find(formation => formation.slug === slug);
}

// Fonction pour récupérer toutes les formations
export function getAllFormations(): FormationData[] {
  return data;
}

// Fonction pour récupérer tous les slugs
export function getAllSlugs(): string[] {
  return data.map(formation => formation.slug);
}