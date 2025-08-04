/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";
import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import Logo from "../primitives/logo";
import { cn } from "@/lib/utils";
import Link from "next/link";



import { CheckIcon } from "lucide-react";
import { navigationItems } from "@/constants";
import Avatar from "../primitives/avatar";

// Types simplifiés
type MenuItem = {
  label: string;
  href: string;
};





// Helper pour identifier les types
function isSimpleArray(arr: any[]): arr is MenuItem[] {
  return (
    arr.length > 0 &&
    "label" in arr[0] &&
    !("title" in arr[0] || "items" in arr[0])
  );
}


function isCategoryArray(arr: any[]): arr is { title: string; items: MenuItem[] }[] {
  return arr.length > 0 && ("title" in arr[0] || "items" in arr[0]);
}


export default function NavbarSpecifique({
  scrollThreshold = 10,
}: {
  scrollThreshold?: number;
}) {
  // États
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);
  const [dropdownPosition, setDropdownPosition] = useState({ left: 0 });
  const [expandedMobileItems, setExpandedMobileItems] = useState<number[]>([]);

  // État pour le scroll
  const [isScrolled, setIsScrolled] = useState(false);

  // Définir des largeurs fixes pour chaque type de dropdown
  const prestationsWidth = 340;
  const formationsDijonWidth = 660;
  const formationsEnLigneWidth = 340;

  // Refs
  const menuItemRefs = useRef<Array<HTMLLIElement | null>>([]);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // États pour le hover
  const [menuHovered, setMenuHovered] = useState(false);
  const [dropdownHovered, setDropdownHovered] = useState(false);
  const closeTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Détecter le scroll
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsScrolled(scrollY > scrollThreshold);
    };

    // Écouter les événements de scroll
    window.addEventListener("scroll", handleScroll);

    // Vérifier la position initiale
    handleScroll();

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, [scrollThreshold]);

  // Calculer les positions des menus après le rendu (SEO-friendly)
  useEffect(() => {
    const calculateMenuPositions = () => {
      if (activeDropdown === null) return;

      const activeItem = menuItemRefs.current[activeDropdown];
      if (activeItem) {
        const rect = activeItem.getBoundingClientRect();

        // Déterminer la largeur en fonction du type de dropdown
        let currentWidth
        if (navigationItems[activeDropdown].label === "Formations à Dijon") {
          currentWidth = formationsDijonWidth;
        } else if (
          navigationItems[activeDropdown].label === "Formations en Ligne"
        ) {
          currentWidth = formationsEnLigneWidth;
        } else {
          currentWidth = prestationsWidth;
        }

        // Calculer la position gauche (alignée avec le bouton)
        let left = rect.left;

        // Vérifier les limites de l'écran
        const screenWidth = window.innerWidth;

        // Éviter que le dropdown sorte de l'écran
        if (left < 20) left = 20;
        if (left + currentWidth > screenWidth - 20) {
          left = screenWidth - currentWidth - 20;
        }

        setDropdownPosition({ left });
      }
    };

    // Calculer au chargement et au redimensionnement
    window.addEventListener("resize", calculateMenuPositions);
    calculateMenuPositions();

    return () => window.removeEventListener("resize", calculateMenuPositions);
  }, [
    activeDropdown,
    prestationsWidth,
    formationsDijonWidth,
    formationsEnLigneWidth,
  ]);

  // Nettoyage au démontage
  useEffect(() => {
    return () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }
    };
  }, []);

  // Gestion de l'entrée du curseur sur un menu
  const handleMenuEnter = (index: number) => {
    setMenuHovered(true);

    // Annuler toute fermeture en attente
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }

    if (navigationItems[index].children) {
      setActiveDropdown(index);
    }
  };

  // Gestion de la sortie du curseur d'un menu
  const handleMenuLeave = () => {
    setMenuHovered(false);

    // Ne fermer que si le dropdown n'est pas survolé
    if (!dropdownHovered) {
      closeTimeoutRef.current = setTimeout(() => {
        setActiveDropdown(null);
      }, 200);
    }
  };

  // Gestion de l'entrée du curseur sur le dropdown
  const handleDropdownEnter = () => {
    setDropdownHovered(true);

    // Annuler toute fermeture en attente
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
  };

  // Gestion de la sortie du curseur du dropdown
  const handleDropdownLeave = () => {
    setDropdownHovered(false);

    // Ne fermer que si le menu n'est pas survolé
    if (!menuHovered) {
      closeTimeoutRef.current = setTimeout(() => {
        setActiveDropdown(null);
      }, 200);
    }
  };

  // Basculer les éléments du menu mobile
  const toggleMobileItem = (index: number) => {
    if (navigationItems[index].children) {
      setExpandedMobileItems((prev) =>
        prev.includes(index)
          ? prev.filter((item) => item !== index)
          : [...prev, index]
      );
    }
  };

  // Obtenir la largeur du dropdown actif
  const getDropdownWidth = () => {
    const nextIsFormationsDijon =
      activeDropdown !== null &&
      navigationItems[activeDropdown]?.label === "Formations à Dijon";

    // Si on va vers Formations à Dijon, on applique directement la largeur maximale
    if (nextIsFormationsDijon) {
      return `${formationsDijonWidth}px`;
    }

    // Sinon on garde les largeurs normales
    if (activeDropdown === null) return `${prestationsWidth}px`;
    const label = navigationItems[activeDropdown].label;
    if (label === "Formations en Ligne") return `${formationsEnLigneWidth}px`;
    return `${prestationsWidth}px`;
  };

  // Déterminer le dropdown actif pour plus de lisibilité
  const isActiveDropdown = (label: string) => {
    return (
      activeDropdown !== null &&
      navigationItems[activeDropdown]?.label === label
    );
  };

  // Déterminer si la navbar doit avoir un background
  const shouldShowBackground = isScrolled;

  return (
    <>
      {/* Navigation Desktop */}
      <header
        id="navbar"
        className={cn(
          "w-full py-3 flex items-center h-16 sm:h-20 sticky top-0 z-40 text-white transition-all duration-300",
          shouldShowBackground ? " bg-background" : "",
          isMenuOpen && "bg-background"
        )}
      >
        <nav className="px-3 sm:px-4 xl:px-0 w-full h-full flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-10">
            <Logo size="lg" />

            {/* Items du Menu Desktop - SEO-friendly */}
            <div className="hidden h-full items-center justify-center lg:flex">
              <nav role="navigation" className="h-full">
                <ul className="group flex h-full items-center justify-center gap-2 text-white *:text-xs">
                  {navigationItems.map((item, index) => (
                    <li
                      key={index}
                      ref={(el) => {
                        menuItemRefs.current[index] = el;
                      }}
                      className="relative"
                      onMouseEnter={() => handleMenuEnter(index)}
                      onMouseLeave={handleMenuLeave}
                    >
                      {item.href != null ? (
                        <Link
                          href={item.href}
                          className="relative flex items-center px-2 py-2 font-medium sm:text-sm"
                        >
                          <span>{item.label}</span>
                        </Link>
                      ) : (
                        <button
                          className="relative flex items-center px-2 py-2 font-medium sm:text-sm cursor-pointer"
                          aria-expanded={activeDropdown === index}
                        >
                          <span>{item.label}</span>
                          <motion.svg
                            viewBox="0 0 20 20"
                            className="h-5 w-5 fill-current ml-1"
                            animate={{
                              rotate: activeDropdown === index ? 260 : 90,
                            }}
                            transition={{ duration: 0.2 }}
                          >
                            <title>Carat</title>
                            <path d="M10.9724 10.0006L6.84766 5.87577L8.02616 4.69727L13.3295 10.0006L8.02616 15.3038L6.84766 14.1253L10.9724 10.0006Z" />
                          </motion.svg>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>

                {/* Container pour le dropdown - toujours présent dans le DOM */}
                <div
                  ref={dropdownRef}
                  className="absolute top-16  z-10 overflow-hidden rounded-lg bg-white text-black shadow-lg duration-200 pointer-events-none opacity-0"
                  style={{
                    width: getDropdownWidth(),
                    left: dropdownPosition.left,
                    opacity: activeDropdown !== null ? 1 : 0,
                    pointerEvents: activeDropdown !== null ? 'auto' : 'none'
                  }}
                  onMouseEnter={handleDropdownEnter}
                  onMouseLeave={handleDropdownLeave}
                >
                  <div className="relative">
      
                    {/* Formations à Dijon */}
                    <div
                      className="w-full duration-200"
                      style={{
                        opacity: isActiveDropdown("Formations à Dijon") ? 1 : 0,
                        transform: `translateX(${isActiveDropdown("Formations à Dijon") ? "0" : "20px"})`,
                        pointerEvents: isActiveDropdown("Formations à Dijon") ? "auto" : "none",
                        display: isActiveDropdown("Formations à Dijon") ? "block" : "none",
                        padding: isActiveDropdown("Formations à Dijon") ? "20px 20px" : "0"
                      }}
                    >
                      <div className="grid grid-cols-2 gap-6">
                        {navigationItems.find(item => item.label === "Formations à Dijon")?.children &&
                          Array.isArray(navigationItems.find(item => item.label === "Formations à Dijon")?.children) &&
                          isCategoryArray(navigationItems.find(item => item.label === "Formations à Dijon")?.children as any) &&
                          (navigationItems.find(item => item.label === "Formations à Dijon")?.children as { title: string; items: MenuItem[] }[]).map((category, catIndex) => (
                            <div key={catIndex}>
                              <p className="text-[13px] uppercase text-gray-500 font-bold mb-2">
                                {category.title}
                              </p>
                              <ul>
                                {category.items.map((item, itemIndex) => (
                                  <li key={itemIndex}>
                                    <Link
                                      href={item.href}
                                      className="block rounded py-2 font-medium duration-500 hover:opacity-40"
                                    >
                                      <div className="flex flex-col">
                                        <span>{item.label.split('(')[0].trim()}</span>

                                      </div>
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))
                        }
                      </div>
                    </div>

                    {/* Formations en Ligne */}
                    <ul
                      className="w-full duration-200"
                      style={{
                        opacity: isActiveDropdown("Formations en Ligne") ? 1 : 0,
                        transform: `translateX(${isActiveDropdown("Formations en Ligne") ? "0" : "20px"})`,
                        pointerEvents: isActiveDropdown("Formations en Ligne") ? "auto" : "none",
                        display: isActiveDropdown("Formations en Ligne") ? "block" : "none",
                        padding: isActiveDropdown("Formations en Ligne") ? "20px 20px" : "0"
                      }}
                    >
                      {navigationItems.find(item => item.label === "Formations en Ligne")?.children &&
                        Array.isArray(navigationItems.find(item => item.label === "Formations en Ligne")?.children) &&
                        isSimpleArray(navigationItems.find(item => item.label === "Formations en Ligne")?.children as any) &&
                        (navigationItems.find(item => item.label === "Formations en Ligne")?.children as MenuItem[]).map((item, index) => (
                          <li key={index}>
                            <Link
                              href={item.href}
                              className="rounded px-3 py-2 font-medium duration-500 hover:opacity-40 flex items-center gap-2"
                            >
                              {item.label} <CheckIcon className="w-4 h-4" />
                            </Link>
                          </li>
                        ))
                      }
                    </ul>
                  </div>
                </div>
              </nav>
            </div>
          </div>

          {/* Call to Actions */}
          <div className="flex items-center justify-end gap-2 sm:gap-4">
            <Avatar firstName="Joséphine" lastName="Mazel" size="sm" email="josephine@gmail.com" />

            {/* Toggle Menu Mobile */}
            <button
              className="pointer-events-auto relative flex h-8 w-8 items-center justify-center lg:hidden sm:mx-2 "
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-expanded={isMenuOpen}
              aria-label="Toggle menu"
            >
              <motion.span
                className="absolute h-0.5 w-5 bg-white"
                animate={{
                  rotate: isMenuOpen ? 45 : 0,
                  translateY: isMenuOpen ? 0 : 6,
                }}
              ></motion.span>
              <motion.span
                className="absolute h-0.5 w-5 bg-white"
                animate={{
                  opacity: isMenuOpen ? 0 : 1,
                }}
              ></motion.span>
              <motion.span
                className="absolute h-0.5 w-5 bg-white"
                animate={{
                  rotate: isMenuOpen ? -45 : 0,
                  translateY: isMenuOpen ? 0 : -6,
                }}
              ></motion.span>
              <span className="sr-only">Menu</span>
            </button>
          </div>
        </nav>
      </header>

      {/* Menu Navigation Mobile - SEO-friendly */}
      <div
        className={cn(
          "fixed inset-0 z-30 flex flex-col bg-background pt-20 lg:hidden text-white transition-all duration-500",
          isMenuOpen ? "opacity-100 visible" : "opacity-0 invisible"
        )}
      >
        <div className="flex-1 overflow-y-auto">
          <ul className="flex flex-col ">
            {navigationItems.map((item, index) => (
              <li key={index} className="">
                <div className="flex items-center justify-between px-5">
                  {item.href != null ? (
                    <Link
                      className="flex-1 py-4 text-lg font-bold cursor-pointer text-shadow-white-lg"
                      href={item.href}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      {item.label}
                    </Link>
                  ) : (
                    <button
                      onClick={() => toggleMobileItem(index)}
                      className="flex-1 py-4 text-lg font-bold cursor-pointer text-left text-shadow-white-lg"
                      aria-expanded={expandedMobileItems.includes(index)}
                    >
                      {item.label}
                    </button>
                  )}
                  {item.children && (
                    <button
                      onClick={() => toggleMobileItem(index)}
                      className="p-2"
                      aria-label={`Toggle ${item.label} submenu`}
                    >
                      <motion.svg
                        viewBox="0 0 24 24"
                        className="h-6 w-6 fill-current"
                        animate={{
                          rotate: expandedMobileItems.includes(index) ? 180 : 0
                        }}
                        transition={{ duration: 0.2 }}
                      >
                        <path d="M7.41 8.59L12 13.17l4.59-4.58L18 10l-6 6-6-6 1.41-1.41z" />
                      </motion.svg>
                    </button>
                  )}
                </div>

                {/* Sous-menus mobiles - SEO-friendly */}
                {item.children && (
                  <div
                    className="bg-white/5 rounded-2xl mx-3.5 overflow-hidden transition-all duration-300 p-3"
                    style={{
                      height: expandedMobileItems.includes(index) ? 'auto' : '0',
                      opacity: expandedMobileItems.includes(index) ? 1 : 0,
                      visibility: expandedMobileItems.includes(index) ? 'visible' : 'hidden',
                      padding: expandedMobileItems.includes(index) ? '12px 0' : '0',
                    }}
                  >
                    <div className="px-5 py-2">
                      {/* Menu Formations en Ligne - liste simple */}
                      {item.label === "Formations en Ligne" && item.children && isSimpleArray(item.children) && (
                        <ul className="space-y-3">
                          {item.children.map((formation, formationIndex) => (
                            <li key={formationIndex}>
                              <Link
                                href={formation.href}
                                className="block py-1.5 text-white hover:text-white/80 transition-colors font-medium text-shadow-white-lg"
                                onClick={() => setIsMenuOpen(false)}
                              >
                                {formation.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>


      </div>
    </>
  );
}
