import { Download, FileText, Folder, Image, Video, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { useMainStore } from "@/store/mainStore";
import { STYLES_FICHIERS } from "@/constants";
import { Document } from "@/types";

const MODAL_ID = "ressources-modal";

export default function RessourcesButton({ hideDropdown }: { hideDropdown: () => void }) {
  const store = useMainStore();
  const data = store.data;
  const [isOpen, setIsOpen] = useState(false);

  const showRessourcesModal = () => {
    setIsOpen(true);
    store.openModal(MODAL_ID); // ← Notifier le store
  };

  const hideRessourcesModal = () => {
    setIsOpen(false);
    
    store.closeModal(MODAL_ID); // ← Notifier le store
    store.isAnyModalOpen();
    hideDropdown();
  };

  const handleDownload = useCallback((document: Document) => {
    console.log(`Téléchargement de ${document.name}`);
    window.open(document.downloadUrl, '_blank');
  }, []);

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
              <div className="">
                <h2 className={`${STYLES_FICHIERS.textWhite} text-2xl font-bold`}>
                  Ressources
                </h2>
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
              <div className="flex flex-col gap-y-0 overflow-y-auto max-h-[600px]">
                {data?.documents && data.documents.length > 0 ? (
                  data.documents.map((doc) => (
                    <DocumentCard
                      key={doc.id}
                      document={doc}
                      onDownload={() => handleDownload(doc)}
                    />
                  ))
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <p className="text-gray-400">Aucune ressource disponible</p>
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

function DocumentCard({
  document,
  onDownload,
}: {
  document: Document;
  onDownload: () => void;
}) {
  // Icône selon le type de fichier
  const getFileIcon = (type: "documents" | "images" | "videos") => {
    if (type === 'documents') {
      return <FileText className="w-5 h-5 text-gray-300" />;
    } else if (type === 'images') {
      return <Image className="w-5 h-5 text-gray-300" />;
    } else if (type === 'videos') {
      return <Video className="w-5 h-5 text-gray-300" />;
    }
    return <FileText className="w-5 h-5 text-gray-300" />;
  };

  return (
    <div
      onClick={onDownload}
      className={`flex items-center gap-4 p-4 ${STYLES_FICHIERS.hoverBackground} transition-colors cursor-pointer`}
    >
      {/* Icône fichier avec couleur selon le type */}
      <div className={`w-10 h-10 ${STYLES_FICHIERS.darkBackground} flex items-center justify-center flex-shrink-0 rounded`}>
        <div className="text-white">
          {getFileIcon(document.type)}
        </div>
      </div>

      {/* Infos fichier */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <h4 className={`${STYLES_FICHIERS.textWhite} font-medium text-base truncate`}>
            {document.name}
          </h4>
        </div>
        <p className="text-sm text-gray-400 truncate">
          {document.description || 'Aucune description'}
        </p>
      </div>

      {/* Bouton download */}
      <motion.button
        onClick={(e) => {
          e.stopPropagation();
          onDownload();
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        transition={{ duration: 0.15 }}
        className="px-4 py-2 bg-white text-black font-medium flex items-center gap-2 flex-shrink-0 hover:bg-gray-200 transition-colors rounded"
      >
        <Download className="w-4 h-4" />
        <span className="text-sm">Télécharger</span>
      </motion.button>
    </div>
  );
}