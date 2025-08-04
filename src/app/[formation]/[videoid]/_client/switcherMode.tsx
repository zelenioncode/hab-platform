"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { PlayerProps } from "@/types";
import { useEditionStore } from "@/store/editStore"; // ✅ NOUVEAU

const PlayerEditMode = dynamic(
  () => import("@/components/platform/Player-EditMode"),
  { ssr: false }
);

const Player = dynamic(() => import("@/components/platform/Player"), {
  ssr: false,
});

export default function SwitcherMode(props: PlayerProps) {
  // ✅ UTILISER LE STORE D'ÉDITION au lieu de l'état local
  const { isEditMode, edit } = useEditionStore();
  const router = useRouter();

  // ✅ Définir l'ID de formation au montage si disponible
  useEffect(() => {
    if (props.data?.id) {
      useEditionStore.getState().setCurrentFormationId(props.data.id);
    }
  }, [props.data?.id]);

  // Fonction pour basculer entre les modes
  const toggleMode = () => {
    edit.toggleEditMode(); // ✅ UTILISER L'ACTION DU STORE
    router.refresh();
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden">
      {/* Bouton fixe en haut au milieu avec effet transparent et flou */}
      <button
        onClick={toggleMode}
        className={`
          fixed top-100 left-5 transform 
          z-50 
          px-3 py-2
          rounded-sm 
          font-medium text-xs
          backdrop-blur-md
          border border-white/20
          shadow-lg shadow-black/30
          transition-all duration-300
          hover:scale-105 active:scale-95
          ${
            isEditMode
              ? "bg-white/30 hover:bg-white/40 text-gray-100 border-gray-400/30"
              : "bg-blue-500/30 hover:bg-blue-500/40 text-blue-100 border-blue-400/30"
          }
        `}
      >
        {isEditMode ? "Éditeur" : "Utilisateur"}
      </button>

      {/* ✅ INDICATEUR VISUEL OPTIONNEL du mode édition */}
 
 

      {isEditMode ? <PlayerEditMode {...props} /> : <Player {...props} />}
    </div>
  );
}