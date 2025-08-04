export const navigationItems = [
  {
    label: "Formations à Dijon",
    href: null,
    children: [
      {
        title: "Pour débutantes",
        items: [
          {
            label: "Eyeliner / Tatouage des Yeux",
            href: "/formation-eyeliner",
          },
          {
            label: "Candy Lips / Tatouage des Lèvres",
            href: "/formation-candy-lips-debutante",
          },
          {
            label: "Microshading / Tatouage des Sourcils",
            href: "/formation-microshading-debutante",
          },
          {
            label: "Tatouage des Taches de Rousseur",
            href: "/formation-taches-de-rousseur",
          },
        ],
      },
      {
        title: "Pour se perfectionner",
        items: [
          {
            label: "Microshading Perfectionnement",
            href: "/formation-microchading-pro",
          },
          {
            label: "Candy Lips Perfectionnement",
            href: "/formation-candy-lips-pro",
          },
        ],
      },
    ],
  },

  {
    label: "Formations en Ligne",
    href: null,
    children: [
      { label: "Eyeliner en ligne", href: "/formation-en-ligne-eyeliner" },
      {
        label: "Microshading en ligne",
        href: "/formation-en-ligne-microshading",
      },
      { label: "Candy Lips en ligne", href: "/formation-en-ligne-candylips" },
      {
        label: "Tache de rousseur en ligne",
        href: "/formation-en-ligne-taches-de-rousseur",
      },
    ],
  },

  {
    label: "Tarifs",
    href: "/tarifs",
  },
];

export const PLAYBACK_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5] as const;

export const SPEED_LABELS = {
  0.5: "0,5 ×",
  0.75: "0,75 ×",
  1: "1 × (Normal)",
  1.25: "1,25 ×",
  1.5: "1,5 ×",
} as const;

export const MIN_VOLUME = 0;
export const MAX_VOLUME = 1;
export const DEFAULT_VOLUME = 1;
export const DEFAULT_PLAYBACK_RATE = 1;
export const SEEK_STEP = 10; // secondes

// Constants pour éviter la répétition
export const STYLES = {
  menuBackground: "bg-[#262626]",
  darkBackground: "bg-[#0f0f0f]",
  hoverBackground: "hover:bg-[#333333]",
  focusBorder: "focus-visible:border-white border-2",
  transparentBorder: "border-2 border-transparent",
  textWhite: "text-white",
  progressBar: "bg-[#808080]",
  progressFill: "bg-[#e52c12]",
} as const;

export const ANIMATION_CONFIG = {
  menuTransition: { duration: 0.2 },
  slideTransition: {
    duration: 0.5,
    ease: [0.4, 0, 0.2, 1] as const,
  },
  noTransition: { duration: 0 },
  slideDelay: 500,
} as const;

/* eslint-disable @typescript-eslint/no-explicit-any */
export const initialState: any = {
  isMenuOpen: false,
  selectedSaison: null,
  selectedEpisode: null,
  displayedSaison: null,
  lastSelectedSaison: null,
  shouldAnimate: false,
};

// Constants - même style sobre
export const STYLES_OBJECTIFS = {
  menuBackground: "bg-[#0f0f0f]",
  cardBackground: "bg-[#262626]",
  hoverBackground: "hover:bg-[#333333]",
  textWhite: "text-white",
} as const;

export const speedOptions = [
  { speed: 0.5, label: "0,5 ×", alignment: "left" },
  { speed: 0.75, label: "0,75 ×", alignment: "center" },
  { speed: 1, label: "1 × (Normal)", alignment: "center" },
  { speed: 1.25, label: "1,25 ×", alignment: "center" },
  { speed: 1.5, label: "1,5 ×", alignment: "right" },
];

// Constants - même style que votre UI
export const STYLES_FICHIERS = {
  menuBackground: "bg-[#262626]",
  darkBackground: "bg-[#0f0f0f]",
  hoverBackground: "hover:bg-[#333333]",
  textWhite: "text-white",
} as const;
