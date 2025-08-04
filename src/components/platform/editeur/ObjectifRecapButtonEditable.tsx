import { Check, GraduationCap, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, useEffect, useCallback, useMemo } from "react";
import { createPortal } from "react-dom";
import { useMainStore } from "@/store/mainStore";
import { STYLES_FICHIERS, STYLES_OBJECTIFS } from "@/constants";
import { Objective } from "@/types";
// ✅ NOUVEAUX IMPORTS OPTIMISÉS
import { 
  EditableText, 
  AddButton, 
  DeleteButton, 
  ObjectiveToggle 
} from "./EditableComponents";    
import { useEditionStore } from "@/store/editStore";  

const MODAL_ID = "objectifs-modal";

export default function ObjectifRecapButton({ hideDropdown }: { hideDropdown: () => void }) {
  const store = useMainStore();
  const data = store.data;
  const [isOpen, setIsOpen] = useState(false);
  const [selectedSeasonId, setSelectedSeasonId] = useState<string | null>(null);

  // ✅ UN SEUL HOOK au lieu de multiples abonnements
  const edition = useEditionStore();

  // Récupération des saisons disponibles ayant des objectifs
  const availableSeasons = useMemo(() => {
    if (!data?.seasons || !data?.objectives) return [];
    
    return data.seasons.filter(season => 
      data.objectives.some(obj => obj.season_id === season.id)
    ).sort((a, b) => a.number - b.number);
  }, [data?.seasons, data?.objectives]);

  // Sélection automatique de la première saison
  useEffect(() => {
    if (availableSeasons.length > 0 && !selectedSeasonId) {
      setSelectedSeasonId(availableSeasons[0].id);
    }
  }, [availableSeasons, selectedSeasonId]);

  // Filtrer les objectifs par saison sélectionnée
  const selectedSeasonObjectives = useMemo(() => {
    if (!data?.objectives || !selectedSeasonId) return [];
    
    return data.objectives
      .filter(obj => obj.season_id === selectedSeasonId)
      .sort((a, b) => (a.order_index || 0) - (b.order_index || 0));
  }, [data?.objectives, selectedSeasonId]);

  // Statistiques globales
  const globalStats = useMemo(() => {
    if (!data?.objectives) return { completed: 0, total: 0, percentage: 0 };

    const completed = data.objectives.filter(obj => obj.isCompleted).length;
    const total = data.objectives.length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;

    return { completed, total, percentage };
  }, [data?.objectives]);

  // ✅ GESTION DES ÉVÉNEMENTS SIMPLIFIÉE
  const showObjectifModal = () => {
    setIsOpen(true);
    store.openModal(MODAL_ID);
    // ✅ Définir l'ID de formation courante dans le store d'édition
    if (data?.id) {
      edition.setCurrentFormationId(data.id);
    }
  };

  const hideObjectifModal = () => {
    setIsOpen(false);
    store.closeModal(MODAL_ID);
    hideDropdown();
  };

  // ✅ SIMPLIFIÉ : Plus besoin de gérer le toggle manuellement
  const handleSeasonSelect = (seasonId: string) => {
    setSelectedSeasonId(seasonId);
  };

  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        hideObjectifModal();
      }
    };

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }

    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Cleanup : fermer le modal si le composant se démonte
  useEffect(() => {
    return () => {
      if (isOpen) {
        store.closeModal(MODAL_ID);
      }
    };
  }, []);

  const modalContent = (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          onClick={hideObjectifModal}
        >
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="relative bg-[#0f0f0f] border border-gray-800/50 rounded-lg w-full max-w-3xl min-h-[400px] max-h-[80vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header du modal */}
            <div className="flex items-center justify-between py-5 px-6 border-b border-gray-800/50">
              <div className="flex-1">
                {/* ✅ TITRE FORMATION ÉDITABLE */}
                <EditableText
                  value="Objectifs de la formation"
                  editingId="formation-objectives-title"
                  actionType="formation-title"
                  formationId={data?.id}
                  placeholder="Titre de la section objectifs..."
                  className={`${STYLES_FICHIERS.textWhite} text-2xl font-bold`}
                />
                <p className="text-gray-400 text-sm mt-1">
                  Progression globale : {globalStats.completed}/{globalStats.total} objectifs validés
                </p>
              </div>

              <button
                onClick={hideObjectifModal}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors ml-4"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Tabs des saisons */}
            <div className="flex border-b border-[#333333] overflow-x-auto">
              {availableSeasons.map((season) => {
                const isActive = selectedSeasonId === season.id;

                return (
                  <button
                    key={season.id}
                    onClick={() => handleSeasonSelect(season.id)}
                    className={`px-6 py-4 font-medium transition-colors border-b-2 flex items-center gap-2 min-w-[140px] whitespace-nowrap ${
                      isActive
                        ? `${STYLES_FICHIERS.textWhite} border-white bg-[#333333]`
                        : "text-gray-400 border-transparent hover:text-gray-300 hover:bg-[#333333]"
                    }`}
                  >
                    <span>Saison {season.number}</span>
                  </button>
                );
              })}
            </div>

            {/* Contenu du modal */}
            <div className=" min-h-[600px] max-h-[600px] overflow-y-auto pb-36">
              {/* ✅ BOUTON AJOUTER OBJECTIF */}
        

              <div className="flex flex-col gap-y-0 ">
                {selectedSeasonObjectives.length > 0 ? (
                  selectedSeasonObjectives.map((objectif) => (
                    <ObjectifCard
                      key={objectif.id}
                      objectif={objectif}
                      formationId={data?.id || ""}
                    />
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-32 text-center">
                    <p className="text-gray-400 text-lg mb-2">Aucun objectif pour cette saison</p>
                    {edition.selectors.canEdit() && (
                      <p className="text-gray-500 text-sm">
                        Utilisez le bouton ci-dessus pour ajouter votre premier objectif
                      </p>
                    )}
                  </div>
                )}
              </div>
              { selectedSeasonId && (
                <div className="p-4 border-b border-gray-800/30">
                  <AddButton
                    text="Ajouter un nouvel objectif"
                    actionType="add-objective"
                    formationId={data?.id}
                    seasonId={selectedSeasonId}
                    className="w-full"
                  />
                </div>
              )}
            </div>

            {/* Footer fixe */}
            <div className="absolute bottom-0 w-full bg-[#0f0f0f]">
              {/* Barre de progression globale */}
              <div className="w-full h-[3px] bg-[#333333] mt-3 rounded-full">
                <motion.div
                  className="h-full bg-white rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${globalStats.percentage}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <div className="px-6 py-6">
                <div className="flex gap-3">
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    transition={{ duration: 0.15 }}
                    className="flex-1 px-4 py-3 bg-white text-black font-medium transition-colors hover:bg-gray-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed rounded"
                    disabled={globalStats.completed < globalStats.total}
                    onClick={() => {
                      if (globalStats.completed === globalStats.total) {
                        console.log("Validation des objectifs...");
                        // Logique de validation des objectifs
                      }
                    }}
                  >
                    {globalStats.completed === globalStats.total
                      ? "🎉 Valider les objectifs"
                      : `${globalStats.total - globalStats.completed} objectifs restants`}
                  </motion.button>
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      <motion.button
        onClick={showObjectifModal}
        className="relative z-10 flex items-center gap-x-2 text-white hover:text-gray-300 transition-colors cursor-pointer duration-200"
      >
        <GraduationCap className="w-[1.3em] h-[1.3em]" />
        <span>Objectifs</span>
      </motion.button>

      {typeof window !== "undefined" &&
        createPortal(
          modalContent,
          document.getElementById("objectifs-modal-root") as HTMLElement
        )}
    </>
  );
}

// ✅ COMPOSANT OBJECTIF CARD REFACTORISÉ
function ObjectifCard({
  objectif,
  formationId,
}: {
  objectif: Objective;
  formationId: string;
}) {
  return (
    <motion.div
      whileHover={{ backgroundColor: "#333333" }}
      transition={{ duration: 0.15 }}
      className="flex items-start gap-4 p-5 py-6 transition-colors border-b border-gray-800/30 last:border-b-0 group/objective"
    >
      {/* ✅ CHECKBOX TOGGLE OPTIMISÉ */}
      <ObjectiveToggle
        formationId={formationId}
        objectiveId={objectif.id}
        isCompleted={objectif.isCompleted}
        className="mt-1"
      />

      {/* Contenu objectif éditable */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-3 mb-2">
          {/* ✅ TITRE OBJECTIF ÉDITABLE */}
          <EditableText
            value={objectif.title}
            editingId={`objective-title-${objectif.id}`}
            actionType="objective-title"
            formationId={formationId}
            objectiveId={objectif.id}
            placeholder="Titre de l'objectif..."
            className={`font-medium text-base ${
              objectif.isCompleted
                ? "text-gray-300 line-through"
                : STYLES_OBJECTIFS.textWhite
            }`}
          />
        </div>
        
        {/* ✅ DESCRIPTION OBJECTIF ÉDITABLE */}
        <EditableText
          value={objectif.description}
          editingId={`objective-description-${objectif.id}`}
          actionType="objective-description"
          formationId={formationId}
          objectiveId={objectif.id}
          placeholder="Description de l'objectif..."
          multiline={true}
          className={`text-sm ${
            objectif.isCompleted ? "text-gray-500" : "text-gray-400"
          }`}
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* Status */}
        <div>
          {objectif.isCompleted ? (
            <div className="px-3 py-1 bg-white text-black text-xs font-medium rounded">
              VALIDÉ
            </div>
          ) : (
            <div className="px-3 py-1 border border-gray-500 text-gray-400 text-xs font-medium rounded">
              EN COURS
            </div>
          )}
        </div>

        {/* ✅ BOUTON DELETE OPTIMISÉ */}
        <div className="opacity-0 group-hover/objective:opacity-100 transition-opacity duration-200">
          <DeleteButton
            actionType="delete-objective"
            formationId={formationId}
            objectiveId={objectif.id}
            confirmText={`Supprimer "${objectif.title}" ?`}
          />
        </div>
      </div>
    </motion.div>
  );
}