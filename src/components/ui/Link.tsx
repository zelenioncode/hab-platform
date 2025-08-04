import React from 'react';
import Link from 'next/link';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

// === DÉFINITION DES VARIANTS AVEC CVA (IDENTIQUE AU BUTTON) ===
const buttonLinkVariants = cva(
  // === CLASSES DE BASE COMMUNES ===
  'font-sfpro inline-flex items-center justify-center transition-all duration-200 font-medium rounded-full border focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed disabled:pointer-events-none cursor-pointer no-underline',
  {
    variants: {
      // === VARIANTS DE STYLE ===
      variant: {
        main: 'bg-btn-main hover:bg-btn-main-hover text-white border-transparent shadow-[var(--shadow-main)] focus:shadow-[var(--shadow-main)] text-shadow-white-large border',
        secondary: 'bg-btn-secondary hover:bg-btn-secondary-hover text-black border-border-secondary shadow-[var(--shadow-secondary)] focus:shadow-[var(--shadow-secondary)] text-shadow-black-large border',
        microshading: 'bg-btn-microshading hover:bg-btn-microshading-hover text-white border-transparent shadow-[var(--shadow-microshading)] focus:shadow-[var(--shadow-microshading)] text-shadow-white-large border',
        candylips: 'bg-btn-candylips hover:bg-btn-candylips-hover text-white border-transparent shadow-[var(--shadow-candylips)] focus:shadow-[var(--shadow-candylips)] text-shadow-white-large border',
        rousseur: 'bg-btn-rousseur hover:bg-btn-rousseur-hover text-white border-transparent shadow-[var(--shadow-rousseur)] focus:shadow-[var(--shadow-rousseur)] text-shadow-white-large border',
        eyeliner: 'bg-btn-eyeliner hover:bg-btn-eyeliner-hover text-white border-transparent shadow-[var(--shadow-eyeliner)] focus:shadow-[var(--shadow-eyeliner)] text-shadow-white-large border',
        directionnel: 'bg-btn-directionnel hover:bg-btn-directionnel-hover text-black border-transparent shadow-[var(--shadow-directionnel)] focus:shadow-[var(--shadow-directionnel)] text-shadow-black-large border',
        carrousel: 'bg-btn-carrousel hover:bg-btn-carrousel-hover text-white border-transparent focus:ring-2 focus:ring-white/30 text-shadow-white-large border',
        'carrousel-play': 'bg-btn-carrousel-play hover:bg-btn-carrousel-play-hover text-white border-border-carrousel-play focus:ring-2 focus:ring-white/30 text-shadow-white-large border',
        'video-player': 'bg-btn-video-player hover:bg-btn-video-player-hover text-black border-transparent focus:ring-2 focus:ring-black/20 text-shadow-black-large border',
      },
      
      // === VARIANTS DE TAILLE (STYLE APPLE + RESPONSIVE) ===
      size: {
        // Small - Compact et minimaliste (style Apple iOS)
        sm: 'px-3 py-1.5 text-sm sm:px-4 sm:py-2 sm:text-sm md:px-4 md:py-2 lg:px-5 lg:py-2.5',
        
        // Medium - Taille standard Apple (44px de hauteur sur mobile)
        md: 'px-4 py-2.5 text-sm sm:px-6 sm:py-3 sm:text-base md:px-6 md:py-3 lg:px-7 lg:py-3.5 lg:text-base',
        
        // Large - Pour les actions principales (style Apple "Continue" buttons)
        lg: 'px-6 py-3.5 text-base sm:px-8 sm:py-4 sm:text-lg md:px-10 md:py-4.5 lg:px-12 lg:py-5 lg:text-lg',
        
        // Extra Large - Hero buttons (style Apple marketing pages)
        xl: 'px-8 py-4.5 text-lg sm:px-10 sm:py-5 sm:text-xl md:px-12 md:py-6 lg:px-16 lg:py-7 lg:text-xl xl:px-20 xl:py-8 xl:text-2xl',
      },
      
      // === VARIANTS POUR BOUTONS ICON-ONLY ===
      iconOnly: {
        true: 'flex items-center justify-center',
        false: 'gap-2 sm:gap-2.5 md:gap-3',
      },
    },
    
    // === VARIANTS COMPOSÉS (COMBINAISONS SPÉCIALES + RESPONSIVE) ===
    compoundVariants: [
      // Tailles spéciales pour les boutons icon-only - Small
      {
        iconOnly: true,
        size: 'sm',
        class: 'w-8 h-8 p-1.5 sm:w-9 sm:h-9 sm:p-2 md:w-10 md:h-10 lg:w-11 lg:h-11',
      },
      // Medium (44px minimum pour accessibilité tactile)
      {
        iconOnly: true,
        size: 'md',
        class: 'w-11 h-11 p-2.5 sm:w-12 sm:h-12 sm:p-3 md:w-13 md:h-13 lg:w-14 lg:h-14 lg:p-3.5',
      },
      // Large
      {
        iconOnly: true,
        size: 'lg',
        class: 'w-14 h-14 p-3.5 sm:w-16 sm:h-16 sm:p-4 md:w-18 md:h-18 lg:w-20 lg:h-20 lg:p-5',
      },
      // Extra Large
      {
        iconOnly: true,
        size: 'xl',
        class: 'w-16 h-16 p-4 sm:w-20 sm:h-20 sm:p-5 md:w-24 md:h-24 md:p-6 lg:w-28 lg:h-28 lg:p-7 xl:w-32 xl:h-32 xl:p-8',
      },
    ],
    
    // === VALEURS PAR DÉFAUT ===
    defaultVariants: {
      variant: 'main',
      size: 'md',
      iconOnly: false,
    },
  }
);

// === INTERFACE DU COMPOSANT ===
interface ButtonLinkProps 
  extends Omit<React.ComponentProps<typeof Link>, 'className'>,
    VariantProps<typeof buttonLinkVariants> {
  // === GESTION DES ICÔNES ===
  icon?: React.ReactNode; // L'icône à afficher
  iconPosition?: 'left' | 'right'; // Position de l'icône par rapport au texte
  
  // === PROPRIÉTÉS ADDITIONNELLES ===
  className?: string;
  disabled?: boolean; // Pour désactiver visuellement le lien
}
export type BaseButtonLinkVariant = VariantProps<typeof buttonLinkVariants>['variant'];
export type HeroButtonLinkVariant = Extract<BaseButtonLinkVariant, 
  "main" | "microshading" | "candylips" | "rousseur" | "browlift" | "eyeliner" | "rehaussement"
>;
// === COMPOSANT BUTTONLINK PRINCIPAL ===
export function ButtonLink({
  href,
  className,
  variant,
  size,
  iconOnly,
  icon,
  iconPosition = 'left',
  children,
  disabled = false,
  target,
  rel,
  ...props
}: ButtonLinkProps) {
  // === RENDU DU CONTENU DU LIEN ===
  const renderContent = () => {
    // Si c'est un bouton icon-only, on affiche seulement l'icône
    if (iconOnly && icon) {
      return icon;
    }

    // Si on a une icône et du texte
    if (icon && children) {
      return iconPosition === 'left' ? (
        <>
          {icon}
          <span>{children}</span>
        </>
      ) : (
        <>
          <span>{children}</span>
          {icon}
        </>
      );
    }

    // Si on a seulement une icône (sans iconOnly)
    if (icon && !children) {
      return icon;
    }

    // Si on a seulement du texte
    return children;
  };

  // === GESTION DES LIENS EXTERNES ===
  const isExternal = typeof href === 'string' && (href.startsWith('http') || href.startsWith('//'));
  const linkProps = {
    target: target || (isExternal ? '_blank' : undefined),
    rel: rel || (isExternal ? 'noopener noreferrer' : undefined),
  };

  // === RENDU FINAL DU COMPOSANT ===
  if (disabled) {
    // Si désactivé, on retourne un span avec les styles mais sans lien
    return (
      <span
        className={cn(buttonLinkVariants({ variant, size, iconOnly, className }))}
        aria-label={iconOnly ? (typeof children === 'string' ? children : 'Link') : undefined}
      >
        {renderContent()}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className={cn(buttonLinkVariants({ variant, size, iconOnly, className }))}
      aria-label={iconOnly ? (typeof children === 'string' ? children : 'Link') : undefined}
      {...linkProps}
      {...props}
    >
      {renderContent()}
    </Link>
  );
}

// === EXPORT DES TYPES ===
export type { ButtonLinkProps };
export { buttonLinkVariants };
  
  