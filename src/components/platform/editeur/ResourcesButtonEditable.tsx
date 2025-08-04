import {
  Download,
  FileText,
  Folder,
  Image,
  Upload,
  Video,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useMainStore } from "@/store/mainStore";
import { STYLES_FICHIERS } from "@/constants";
import { Document } from "@/types";
// ✅ NOUVEAUX IMPORTS OPTIMISÉS
import { 
  EditableText, 
  AddButton, 
  DeleteButton, 
  FileUploadButton 
} from "./EditableComponents";
import { useEditionStore } from "@/store/editStore";

const MODAL_ID = "ressources-modal";

export default function RessourcesButton({
  hideDropdown,
}: {
  hideDropdown: () => void;
}) {
  const store = useMainStore();
  const data = store.data;
  const [isOpen, setIsOpen] = useState(false);

  // ✅ UN SEUL HOOK au lieu de multiples abonnements
  const edition = useEditionStore();

  // ✅ GESTION DES ÉVÉNEMENTS SIMPLIFIÉE
  const showRessourcesModal = () => {
    setIsOpen(true);
    store.openModal(MODAL_ID);
    // ✅ Définir l'ID de formation courante dans le store d'édition
    if (data?.id) {
      edition.setCurrentFormationId(data.id);
    }
  };

  const hideRessourcesModal = () => {
    setIsOpen(false);
    store.closeModal(MODAL_ID);
    store.isAnyModalOpen();
    hideDropdown();
  };



  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        hideRessourcesModal();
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
          onClick={hideRessourcesModal}
        >
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

          {/* Modal */}
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.95, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="relative bg-[#0f0f0f] border border-gray-800/50 rounded-lg w-full max-w-4xl min-h-[400px] max-h-[80vh] overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header du modal */}
            <div className="flex items-center justify-between py-5 px-6 border-b border-gray-800/50">
              <div className="flex-1">
                {/* ✅ TITRE RESSOURCES ÉDITABLE */}
                <EditableText
                  value="Ressources"
                  editingId="ressources-title"
                  actionType="formation-title" // Ou créer un type spécifique si nécessaire
                  formationId={data?.id}
                  placeholder="Titre de la section ressources..."
                  className={`${STYLES_FICHIERS.textWhite} text-2xl font-bold`}
                />
                <p className="text-gray-400 text-sm mt-1">
                  Toutes les ressources téléchargeables pour vous aider.
                </p>
              </div>

              <button
                onClick={hideRessourcesModal}
                className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Contenu du modal */}
            <div className="pb-3">
              {/* ✅ BOUTONS AJOUTER DOCUMENTS PAR TYPE */}
                <div className="p-4 border-b border-gray-800/30">
                  <div className="flex gap-3 justify-center">
                    <AddButton
                      text="Nouveau document"
                      actionType="add-document"
                      formationId={data?.id}
                      documentType="documents"
                      className="flex-1 "
                    />
             
                  </div>
                </div>
             

              <div className="flex flex-col gap-y-0 overflow-y-auto max-h-[600px] pb-24">
                {data?.documents && data.documents.length > 0 ? (
                  data.documents.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      document={doc}
                      formationId={data?.id || ""}
                    />
                  ))
                ) : (
                  <div className="flex flex-col items-center justify-center h-64 text-center">
                    <Folder className="w-16 h-16 text-gray-600 mb-4" />
                    <p className="text-gray-400 text-lg mb-2">Aucune ressource disponible</p>
                    {edition.selectors.canEdit() && (
                      <p className="text-gray-500 text-sm">
                        Utilisez les boutons ci-dessus pour ajouter vos premiers documents
                      </p>
                    )}
                  </div>
                )}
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
        onClick={showRessourcesModal}
        className="relative z-10 flex items-center gap-x-2 text-white hover:text-gray-300 transition-colors cursor-pointer duration-200"
      >
        <Folder className="w-[1.3em] h-[1.3em]" />
        <span>Ressources</span>
      </motion.button>

      {typeof window !== "undefined" &&
        createPortal(
          modalContent,
          document.getElementById("ressources-modal-root") as HTMLElement
        )}
    </>
  );
}

// ✅ COMPOSANT DOCUMENT CARD REFACTORISÉ
function DocumentCard({
  document,
  formationId,
}: {
  document: Document;
  formationId: string;
}) {
  // Icône selon le type de fichier
  const getFileIcon = (type: "documents" | "images" | "videos") => {
    const iconClass = "w-5 h-5 text-gray-300";
    
    switch (type) {
      case "documents":
        return <FileText className={iconClass} />;
      case "images":
        return <Image className={iconClass} />;
      case "videos":
        return <Video className={iconClass} />;
      default:
        return <FileText className={iconClass} />;
    }
  };

  // Types de fichiers acceptés selon le type de document
  const getAcceptedFileTypes = (type: "documents" | "images" | "videos") => {
    switch (type) {
      case "documents":
        return ".pdf,.doc,.docx,.txt,.rtf";
      case "images":
        return ".jpg,.jpeg,.png,.gif,.webp,.svg";
      case "videos":
        return ".mp4,.avi,.mov,.wmv,.flv,.webm";
      default:
        return "*";
    }
  };

  return (
    <div
      className={`group/document flex items-center gap-4 p-4 ${STYLES_FICHIERS.hoverBackground} transition-colors cursor-pointer`}
    >
      {/* Icône fichier avec couleur selon le type */}
      <div
        className={`w-10 h-10 ${STYLES_FICHIERS.darkBackground} flex items-center justify-center flex-shrink-0 rounded`}
      >
        <div className="text-white">{getFileIcon(document.type)}</div>
      </div>

      {/* Infos fichier éditables */}
      <div className="flex-1 min-w-0" onClick={(e) => e.stopPropagation()}>
        <div className="mb-1">
          {/* ✅ NOM DOCUMENT ÉDITABLE */}
          <EditableText
            value={document.name}
            editingId={`document-name-${document.id}`}
            actionType="document-name"
            formationId={formationId}
            documentId={document.id}
            placeholder="Nom du document..."
            className={`${STYLES_FICHIERS.textWhite} font-medium text-base`}
            maxWidth="300px"
          />
        </div>
        
        {/* ✅ DESCRIPTION DOCUMENT ÉDITABLE */}
        <EditableText
          value={document.description || ""}
          editingId={`document-description-${document.id}`}
          actionType="document-description"
          formationId={formationId}
          documentId={document.id}
          placeholder="Description du document..."
          className="text-sm text-gray-400"
          maxWidth="400px"
          multiline={true}
        />
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 flex-shrink-0">
        {/* ✅ BOUTON UPLOAD OPTIMISÉ */}
        <div className="opacity-0 group-hover/document:opacity-100 transition-opacity duration-200">
          <FileUploadButton
            formationId={formationId}
            documentId={document.id}
            acceptedTypes={getAcceptedFileTypes(document.type)}
          >
            Upload
          </FileUploadButton>
        </div>

        {/* Bouton download */}
        <motion.button
          onClick={(e) => {
            e.stopPropagation();
          }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          transition={{ duration: 0.15 }}
          className="px-4 py-2 bg-white text-black font-medium flex items-center gap-2 flex-shrink-0 hover:bg-gray-200 transition-colors rounded"
          disabled={!document.downloadUrl}
          title={document.downloadUrl ? "Télécharger" : "Aucun fichier disponible"}
        >
          <Download className="w-4 h-4" />
          <span className="text-sm">Télécharger</span>
        </motion.button>

        {/* ✅ BOUTON DELETE OPTIMISÉ */}
        <div className="opacity-0 group-hover/document:opacity-100 transition-opacity duration-200">
          <DeleteButton
            actionType="delete-document"
            formationId={formationId}
            documentId={document.id}
            confirmText={`Supprimer "${document.name}" ?`}
          />
        </div>
      </div>
    </div>
  );
}