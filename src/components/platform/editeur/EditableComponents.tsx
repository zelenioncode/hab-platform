/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useRef, useEffect, useCallback } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Plus,
  Trash2,
  Check,
  X,
  Upload,
  Image as ImageIcon,
  Play,
  RefreshCw,
  AlertCircle,
  VideoIcon,
  FileVideo,
  FileText,
  Info,
} from "lucide-react";
import { useDropzone } from "react-dropzone";
import { useEditionStore } from "@/store/editStore";
import { useRouter } from "next/navigation";
// ==========================================
// TYPES POUR LES COMPOSANTS
// ==========================================

type ActionType =
  | "formation-title"
  | "season-title"
  | "episode-title"
  | "episode-synopsis"
  | "objective-title"
  | "objective-description"
  | "document-name"
  | "document-description";

type AddActionType =
  | "add-season"
  | "add-episode"
  | "add-objective"
  | "add-document"
  | "add-episode-recap";

type DeleteActionType =
  | "delete-season"
  | "delete-episode"
  | "delete-objective"
  | "delete-document";

// ==========================================
// COMPOSANT TEXTE ÉDITABLE OPTIMISÉ
// ==========================================

interface EditableTextProps {
  value: string;
  editingId: string;
  className?: string;
  placeholder?: string;
  multiline?: boolean;
  maxWidth?: string;
  // Props pour identifier l'action
  formationId?: string;
  seasonId?: string;
  episodeId?: string;
  objectiveId?: string;
  documentId?: string;
  actionType: ActionType;
}

export function EditableText({
  value,
  editingId,
  className = "",
  placeholder = "Cliquez pour éditer...",
  multiline = false,
  maxWidth = "none",
  formationId,
  seasonId,
  episodeId,
  objectiveId,
  documentId,
  actionType,
}: EditableTextProps) {
  const [tempValue, setTempValue] = useState(value);
  const inputRef = useRef<HTMLInputElement | HTMLTextAreaElement>(null);

  const {
    isEditMode,
    currentFormationId,
    formation,
    seasons,
    episodes,
    objectives,
    documents,
    edit,
    selectors,
  } = useEditionStore();

  const isEditing = selectors.isElementEditing(editingId);
  const canEdit = selectors.canEdit();

  // Synchroniser avec les changements externes
  useEffect(() => {
    setTempValue(value);
  }, [value]);

  // Focus automatique en mode édition
  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      if (!multiline) {
        (inputRef.current as HTMLInputElement).select();
      }
    }
  }, [isEditing, multiline]);

  const handleDoubleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();

      if (!canEdit) {
        console.warn("⚠️ Édition en cours ailleurs, impossible d'éditer:", editingId);
        return;
      }

      setTempValue(value);
      edit.startEditing(editingId, actionType, value);
    },
    [canEdit, value, editingId, actionType, edit]
  );

  const handleSave = useCallback(async () => {
    const trimmedValue = tempValue.trim();
    
    if (trimmedValue === value.trim()) {
      edit.stopEditing();
      return;
    }

    try {
      const finalFormationId = formationId || currentFormationId;
      if (!finalFormationId) {
        console.error("❌ formationId manquant");
        edit.stopEditing();
        return;
      }

      switch (actionType) {
        case "formation-title":
          await formation.updateTitle(finalFormationId, trimmedValue);
          break;
        case "season-title":
          if (seasonId) {
            await seasons.updateTitle(finalFormationId, seasonId, trimmedValue);
          }
          break;
        case "episode-title":
          if (episodeId) {
            await episodes.updateTitle(finalFormationId, episodeId, trimmedValue);
          }
          break;
        case "episode-synopsis":
          if (episodeId) {
            await episodes.updateSynopsis(finalFormationId, episodeId, trimmedValue);
          }
          break;
        case "objective-title":
          if (objectiveId) {
            await objectives.updateTitle(finalFormationId, objectiveId, trimmedValue);
          }
          break;
        case "objective-description":
          if (objectiveId) {
            await objectives.updateDescription(finalFormationId, objectiveId, trimmedValue);
          }
          break;
        case "document-name":
          if (documentId) {
            await documents.updateName(finalFormationId, documentId, trimmedValue);
          }
          break;
        case "document-description":
          if (documentId) {
            await documents.updateDescription(finalFormationId, documentId, trimmedValue);
          }
          break;
        default:
          console.warn("❌ Type d'action non reconnu:", actionType);
      }

      console.log("✅ Sauvegarde réussie");
    } catch (error) {
      console.error("❌ Erreur lors de la sauvegarde:", error);
      setTempValue(value);
    }

    edit.stopEditing();
  }, [
    tempValue,
    value,
    actionType,
    formationId,
    currentFormationId,
    seasonId,
    episodeId,
    objectiveId,
    documentId,
    formation,
    seasons,
    episodes,
    objectives,
    documents,
    edit,
  ]);

  const handleCancel = useCallback(() => {
    setTempValue(value);
    edit.cancelEditing();
  }, [value, edit]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    // ✅ BLOQUER la propagation vers MediaController pour TOUTES les touches
    e.stopPropagation();
    
    // Gestion normale des touches spéciales
    if (e.key === "Enter" && !multiline) {
      e.preventDefault();
      handleSave();
    }
    if (e.key === "Escape") {
      e.preventDefault();
      handleCancel();
    }

    // Pour toutes les autres touches (y compris espace), on bloque juste la propagation
    // mais on laisse le comportement par défaut dans l'input
  }, [multiline, handleSave, handleCancel]);

  const handleKeyUp = useCallback((e: React.KeyboardEvent) => {
    e.stopPropagation(); // Empêcher MediaController de voir l'événement
  }, []);
  
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    e.stopPropagation(); // Empêcher MediaController de voir l'événement
  }, []);
  if (isEditing) {
    const InputComponent = multiline ? "textarea" : "input";

    return (
      <div className="w-full space-y-2" data-testid={`editing-${editingId}`}>
        <InputComponent
          ref={inputRef as any}
          type={multiline ? undefined : "text"}
          value={tempValue}
          onChange={(e) => setTempValue(e.target.value)} // Simple et direct
          onKeyDown={handleKeyDown}    // ✅ Bloque la propagation
          onKeyUp={handleKeyUp}        // ✅ Bloque la propagation  
          onKeyPress={handleKeyPress}
          className={`w-full bg-white/10 text-white border-2 border-white/30 focus:border-white outline-none rounded px-3 py-2 ${className} ${
            multiline ? "min-h-[80px] resize-vertical" : "h-auto"
          }`}
          placeholder={placeholder}
          rows={multiline ? 5 : undefined}
          autoFocus
        />

        <div className="flex gap-2 justify-end">
          <button
            onClick={handleSave}
            className="p-2 bg-green-600/90 hover:bg-green-600 text-white rounded transition-colors shadow-lg z-50"
            title="Sauvegarder"
          >
            <Check size={16} />
          </button>
          <button
            onClick={handleCancel}
            className="p-2 bg-red-600/90 hover:bg-red-600 text-white rounded transition-colors shadow-lg z-50"
            title="Annuler"
          >
            <X size={16} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`w-full cursor-pointer hover:bg-white/10 transition-colors duration-200 rounded px-2 py-1 border-2 border-transparent hover:border-white/20 min-h-[2rem] flex ${
        multiline ? "items-start" : "items-center"
      } ${className} ${!canEdit ? "opacity-50 cursor-not-allowed" : ""}`}
      onDoubleClick={canEdit ? handleDoubleClick : undefined}
      title={canEdit ? "Double-cliquez pour éditer" : "Édition en cours ailleurs"}
      style={{ maxWidth: maxWidth !== "none" ? maxWidth : undefined }}
      data-testid={`editable-${editingId}`}
    >
      <span
        className={`text-white flex-1 ${
          multiline || value.includes('\n')
            ? "break-words leading-relaxed py-1 whitespace-pre-wrap"
            : "break-words leading-relaxed py-1"
        }`}
      >
        {value || <span className="text-white/50 italic">{placeholder}</span>}
      </span>
    </div>
  );
}
// ==========================================
// BOUTON AJOUTER OPTIMISÉ
// ==========================================

interface AddButtonProps {
  text: string;
  className?: string;
  formationId?: string;
  seasonId?: string;
  actionType: AddActionType;
  documentType?: "documents" | "images" | "videos";
}

export function AddButton({
  text,
  className = "",
  formationId,
  seasonId,
  actionType,
  documentType,
}: AddButtonProps) {
  // ✅ Utilisation correcte du store
  const {
    currentFormationId,
    seasons,
    episodes,
    objectives,
    documents,
    selectors,
  } = useEditionStore();

  const canEdit = selectors.canEdit();

  const handleClick = useCallback(async () => {
    if (!canEdit) {
      console.warn("⚠️ Édition en cours, impossible d'ajouter un élément");
      return;
    }

    try {
      const finalFormationId = formationId || currentFormationId;
      if (!finalFormationId) {
        console.error("❌ formationId manquant");
        return;
      }

      switch (actionType) {
        case "add-season":
          await seasons.create(finalFormationId);
          break;

        case "add-episode":
          if (seasonId) {
            await episodes.create(finalFormationId, seasonId);
          }
          break;

        case "add-episode-recap":
          if (seasonId) {
            await episodes.createRecap(finalFormationId, seasonId);
          }
          break;

        case "add-objective":
          if (seasonId) {
            await objectives.create(finalFormationId, seasonId);
          }
          break;

        case "add-document":
          if (documentType) {
            await documents.create(finalFormationId, documentType);
          }
          break;

        default:
          console.warn("❌ Type d'action non reconnu:", actionType);
      }

      console.log("✅ Élément ajouté avec succès");
    } catch (error) {
      console.error("❌ Erreur lors de l'ajout:", error);
    }
  }, [
    canEdit,
    actionType,
    formationId,
    currentFormationId,
    seasonId,
    documentType,
    seasons,
    episodes,
    objectives,
    documents,
  ]);



  return (
    <motion.button
      whileHover={canEdit ? { scale: 1.02 } : {}}
      whileTap={canEdit ? { scale: 0.98 } : {}}
      onClick={handleClick}
      disabled={!canEdit}
      className={`flex items-center gap-2 w-full p-3  transition-all duration-200 rounded ${!canEdit ? "opacity-50 cursor-not-allowed " : ""
        } ${className}  ${actionType === "add-episode-recap" ? "border-2 border-dashed border-red-500 text-red-500 hover:text-red-500 hover:bg-red-500/10" : "border-2 border-dashed border-white/20 hover:border-white/40 text-white/70 hover:text-white hover:bg-white/10"}`}
      data-testid="add-button"
    >
      <Plus size={20} className={`${actionType === "add-episode-recap" ? "text-red-500" : "text-white/50"}`} />
      <span className="font-medium">{text}</span>
    </motion.button>
  );
}

// ==========================================
// BOUTON SUPPRIMER OPTIMISÉ
// ==========================================

interface DeleteButtonProps {
  confirmText?: string;
  className?: string;
  formationId?: string;
  seasonId?: string;
  episodeId?: string;
  objectiveId?: string;
  documentId?: string;
  actionType: DeleteActionType;
}

export function DeleteButton({
  confirmText = "Supprimer ?",
  className = "",
  formationId,
  seasonId,
  episodeId,
  objectiveId,
  documentId,
  actionType,
}: DeleteButtonProps) {
  const [showConfirm, setShowConfirm] = useState(false);

  // ✅ Utilisation correcte du store
  const {
    currentFormationId,
    seasons,
    episodes,
    objectives,
    documents,
    selectors,
  } = useEditionStore();

  const canEdit = selectors.canEdit();

  const handleDelete = useCallback(async () => {
    if (!canEdit) {
      console.warn("⚠️ Édition en cours, impossible de supprimer");
      return;
    }

    if (!showConfirm) {
      setShowConfirm(true);
      setTimeout(() => setShowConfirm(false), 3000);
      return;
    }

    try {
      const finalFormationId = formationId || currentFormationId;
      if (!finalFormationId) {
        console.error("❌ formationId manquant");
        return;
      }

      switch (actionType) {
        case "delete-season":
          if (seasonId) {
            await seasons.delete(finalFormationId, seasonId);
          }
          break;

        case "delete-episode":
          if (episodeId) {
            await episodes.delete(finalFormationId, episodeId);
          }
          break;

        case "delete-objective":
          if (objectiveId) {
            await objectives.delete(finalFormationId, objectiveId);
          }
          break;

        case "delete-document":
          if (documentId) {
            await documents.delete(finalFormationId, documentId);
          }
          break;

        default:
          console.warn("❌ Type d'action non reconnu:", actionType);
      }

      console.log("✅ Élément supprimé avec succès");
    } catch (error) {
      console.error("❌ Erreur lors de la suppression:", error);
    }

    setShowConfirm(false);
  }, [
    canEdit,
    showConfirm,
    actionType,
    formationId,
    currentFormationId,
    seasonId,
    episodeId,
    objectiveId,
    documentId,
    seasons,
    episodes,
    objectives,
    documents,
  ]);

  useEffect(() => {
    if (!canEdit && showConfirm) {
      setShowConfirm(false);
    }
  }, [canEdit, showConfirm]);

  return (
    <button
      onClick={handleDelete}
      disabled={!canEdit}
      className={`p-1 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded transition-all duration-200 ${!canEdit ? "opacity-50 cursor-not-allowed" : ""
        } ${className}`}
      title={
        canEdit ? (showConfirm ? confirmText : "Supprimer") : "Édition en cours"
      }
      data-testid="delete-button"
    >
      <Trash2 size={16} />
    </button>
  );
}

// ==========================================
// ÉDITEUR D'IMAGE OPTIMISÉ
// ==========================================

interface ImageEditorProps {
  currentUrl: string;
  editingId: string;
  className?: string;
  formationId?: string;
  episodeId: string;
}

export function ImageEditor({
  currentUrl,
  editingId,
  className = "",
  formationId,
  episodeId,
}: ImageEditorProps) {
  const [tempUrl, setTempUrl] = useState<string>(currentUrl);
  const [tempFile, setTempFile] = useState<File | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);

  // ✅ Utilisation correcte du store
  const { currentFormationId, episodes, edit, selectors } = useEditionStore();

  const canEdit = selectors.canEdit();
  const isEditing = selectors.isElementEditing(editingId);

  useEffect(() => {
    setTempUrl(currentUrl);
  }, [currentUrl]);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];

      if (!file.type.startsWith("image/")) {
        alert("Veuillez sélectionner un fichier image valide");
        return;
      }

      const fileUrl = URL.createObjectURL(file);
      setTempUrl(fileUrl);
      setTempFile(file);

      console.log("📁 Fichier image sélectionné:", file.name, file.size);
    }
  }, []);

  const {
    getRootProps,
    getInputProps,
    isDragActive: dropzoneIsDragActive,
  } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".jpeg", ".jpg", ".png", ".gif", ".webp"],
    },
    multiple: false,
    maxSize: 15 * 1024 * 1024,
    disabled: !isEditing,
  });

  useEffect(() => {
    setIsDragActive(dropzoneIsDragActive);
  }, [dropzoneIsDragActive]);

  const handleStartEditing = useCallback(() => {
    if (!canEdit) {
      console.warn(
        "⚠️ Édition en cours ailleurs, impossible d'éditer l'image:",
        editingId
      );
      return;
    }

    setTempUrl(currentUrl);
    edit.startEditing(editingId, "episode-thumbnail", currentUrl);
  }, [canEdit, currentUrl, editingId, edit]);

  const handleSave = useCallback(async () => {
    if (tempUrl === currentUrl && !tempFile) {
      edit.stopEditing();
      return;
    }

    try {
      const finalFormationId = formationId || currentFormationId;
      if (!finalFormationId || !episodeId) {
        console.error("❌ formationId ou episodeId manquant");
        edit.stopEditing();
        return;
      }

      // ✅ Utiliser le fichier si disponible, sinon l'URL
      if (tempFile) {
        await episodes.updateThumbnail(finalFormationId, episodeId, tempFile);
      } else {
        // Si c'est juste une URL, on peut la traiter différemment
        console.log("📝 Mise à jour avec URL:", tempUrl);
        // Ici vous devrez adapter selon votre logique métier
      }
      console.log("✅ Miniature mise à jour");
    } catch (error) {
      console.error("❌ Erreur lors de la sauvegarde de l'image:", error);
      setTempUrl(currentUrl);
      setTempFile(null);
    }

    edit.stopEditing();
  }, [
    tempUrl,
    currentUrl,
    tempFile,
    formationId,
    currentFormationId,
    episodeId,
    episodes,
    edit,
  ]);

  const handleCancel = useCallback(() => {
    setTempUrl(currentUrl);
    setTempFile(null);
    edit.cancelEditing();
  }, [currentUrl, edit]);

  if (isEditing) {
    return (
      <div
        className={`space-y-2 ${className}`}
        data-testid={`editing-image-${editingId}`}
      >
        {/* ✅ ZONE DE DROP COMPACTE */}
        <div
          {...getRootProps()}
          className={`border border-dashed rounded-md p-3 text-center transition-all duration-200 cursor-pointer ${isDragActive
              ? "border-blue-400 bg-blue-500/10"
              : "border-white/40 hover:border-white/60 bg-white/5"
            }`}
        >
          <input {...getInputProps()} />

          {tempFile ? (
            <div className="flex items-center gap-2">
              <img
                src={tempUrl}
                alt="Aperçu"
                className="w-12 h-12 object-cover rounded"
              />
              <p className="text-white/70 text-xs">
                Nouvelle image: {tempFile.name}
              </p>
            </div>
          ) : (
            <div className="flex items-center justify-center gap-2 py-4">
              <Upload size={16} className="text-white/50" />
              <p className="text-white/70 text-xs">Glisser ou cliquer</p>
            </div>
          )}
        </div>

        {/* ✅ INPUT URL COMPACT */}
        <input
          type="url"
          value={tempUrl}
          onChange={(e) => {
            setTempUrl(e.target.value);
            setTempFile(null); // Réinitialiser le fichier si on change l'URL
          }}
          placeholder="https://example.com/image.jpg"
          className="w-full bg-white/10 text-white border border-white/30 focus:border-white outline-none rounded px-2 py-1 text-xs"
        />

        {/* ✅ BOUTONS COMPACTS */}
        <div className="flex gap-1 justify-end">
          <button
            onClick={handleSave}
            className="p-1.5 bg-green-600/90 hover:bg-green-600 text-white rounded transition-colors"
            title="Sauvegarder"
          >
            <Check size={12} />
          </button>
          <button
            onClick={handleCancel}
            className="p-1.5 bg-red-600/90 hover:bg-red-600 text-white rounded transition-colors"
            title="Annuler"
          >
            <X size={12} />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative group ${className}`}
      data-testid={`image-${editingId}`}
    >
      <img
        src={currentUrl}
        alt="Image de l'épisode"
        className="w-full h-full object-cover rounded"
        onError={(e) => {
          const img = e.target as HTMLImageElement;
          if (!img.src.includes("placeholder")) {
            console.warn(`❌ Erreur chargement image: ${currentUrl}`);
            img.src = "https://via.placeholder.com/150";
          }
        }}
      />
      <div
        className={`absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity duration-200 rounded flex items-center justify-center ${!canEdit ? "pointer-events-none" : ""
          }`}
      >
        <button
          onClick={canEdit ? handleStartEditing : undefined}
          disabled={!canEdit}
          className={`flex items-center gap-1 px-2 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs transition-colors ${!canEdit ? "opacity-50 cursor-not-allowed" : ""
            }`}
          title={canEdit ? "Modifier Image" : "Édition en cours"}
        >
          <ImageIcon size={12} />
          Modifier
        </button>
      </div>
    </div>
  );
}

// ==========================================
// BOUTON UPLOAD FICHIER OPTIMISÉ
// ==========================================

interface FileUploadButtonProps {
  className?: string;
  formationId?: string;
  documentId: string;
  acceptedTypes?: string;
  children?: React.ReactNode;
}

export function FileUploadButton({
  className = "",
  formationId,
  documentId,
  acceptedTypes = ".pdf,.doc,.docx,.jpg,.jpeg,.png,.gif,.mp4,.avi,.mov",
  children,
}: FileUploadButtonProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ✅ Utilisation correcte du store
  const { currentFormationId, documents, selectors } = useEditionStore();

  const canEdit = selectors.canEdit();

  const handleFileSelect = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && canEdit) {
        try {
          const finalFormationId = formationId || currentFormationId;
          if (!finalFormationId) {
            console.error("❌ formationId manquant");
            return;
          }

          console.log("📁 Fichier sélectionné:", file.name);
          await documents.uploadFile(finalFormationId, documentId, file);
          console.log("✅ Fichier uploadé avec succès");
        } catch (error) {
          console.error("❌ Erreur lors de l'upload:", error);
        }
      }

      if (e.target) {
        e.target.value = "";
      }
    },
    [canEdit, formationId, currentFormationId, documentId, documents]
  );

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (!canEdit) return;
      fileInputRef.current?.click();
    },
    [canEdit]
  );

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept={acceptedTypes}
        onChange={handleFileSelect}
        className="hidden"
      />

      <motion.button
        onClick={handleClick}
        disabled={!canEdit}
        whileHover={canEdit ? { scale: 1.05 } : {}}
        whileTap={canEdit ? { scale: 0.95 } : {}}
        transition={{ duration: 0.15 }}
        className={`flex items-center gap-2 px-3 py-2 bg-blue-600 text-white font-medium hover:bg-blue-700 transition-colors rounded ${!canEdit ? "opacity-50 cursor-not-allowed" : ""
          } ${className}`}
        title={canEdit ? "Sélectionner un fichier" : "Édition en cours"}
      >
        <Upload className="w-4 h-4" />
        {children || <span className="text-sm">Upload</span>}
      </motion.button>
    </>
  );
}

// ==========================================
// TOGGLE OBJECTIF OPTIMISÉ
// ==========================================

interface ObjectiveToggleProps {
  formationId?: string;
  objectiveId: string;
  isCompleted: boolean;
  className?: string;
}

export function ObjectiveToggle({
  formationId,
  objectiveId,
  isCompleted,
  className = "",
}: ObjectiveToggleProps) {
  // ✅ Utilisation correcte du store
  const { currentFormationId, objectives, selectors } = useEditionStore();

  const canEdit = selectors.canEdit();

  const handleToggle = useCallback(async () => {
    if (!canEdit) {
      console.warn("⚠️ Édition en cours, impossible de toggle");
      return;
    }

    try {
      const finalFormationId = formationId || currentFormationId;
      if (!finalFormationId) {
        console.error("❌ formationId manquant");
        return;
      }

      await objectives.toggle(finalFormationId, objectiveId);
      console.log("✅ Objectif toggled avec succès");
    } catch (error) {
      console.error("❌ Erreur lors du toggle:", error);
    }
  }, [canEdit, formationId, currentFormationId, objectiveId, objectives]);

  return (
    <button
      onClick={handleToggle}
      disabled={!canEdit}
      className={`w-5 h-5 border-2 rounded flex items-center justify-center flex-shrink-0 mt-1 transition-colors ${isCompleted
          ? "border-white bg-white"
          : "border-gray-500 bg-transparent hover:border-gray-400"
        } ${!canEdit ? "opacity-50 cursor-not-allowed" : "cursor-pointer"
        } ${className}`}
    >
      {isCompleted && <Check className="w-3 h-3 text-black" />}
    </button>
  );
}

interface VideoData {
  id: string;
  title: string;
  videoUrl?: string;
  muxAssetId?: string;
  hasVideo: boolean;
}

interface VideoManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  formationId: string;
  episodeId: string;
  videoData: VideoData;
}

interface VideoManagerButtonProps {
  formationId: string;
  episodeId: string;
  videoData: VideoData;
  className?: string;
}

export function VideoManagerModal({
  isOpen,
  onClose,
  formationId,
  episodeId,
  videoData,
}: VideoManagerModalProps) {
  const [uploadProgress, setUploadProgress] = useState(0);
  const [localStatus, setLocalStatus] = useState<
    "idle" | "uploading" | "processing" | "success" | "error"
  >("idle");
  const [localMessage, setLocalMessage] = useState("");
  const [activeTab, setActiveTab] = useState<"video" | "chapters">("video");

  // États pour VTT
  const [vttFile, setVttFile] = useState<File | null>(null);
  const [vttStatus, setVttStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [vttMessage, setVttMessage] = useState("");

  const { episodes, loadingState, errorState, edit } = useEditionStore();

  const isLoading =
    loadingState.isLoading &&
    (loadingState.operation === "update-episode-video" ||
      loadingState.operation === "replace-episode-video" ||
      loadingState.operation === "remove-episode-video" ||
      loadingState.operation === "update-episode-vtt" ||
      loadingState.operation === "remove-episode-vtt" ||
      loadingState.operation === "check-video-status");

  // Reset états locaux quand le modal s'ouvre
  useEffect(() => {
    if (isOpen) {
      setLocalStatus("idle");
      setLocalMessage("");
      setUploadProgress(0);
      setVttFile(null);
      setVttStatus("idle");
      setVttMessage("");     
       setActiveTab("video");

      edit.clearError();
    }
  }, [isOpen]);

  // ==========================================
  // VALIDATION FICHIER
  // ==========================================
  const validateVideoFile = useCallback(
    (file: File): { valid: boolean; error?: string } => {
      if (!file.type.startsWith("video/")) {
        return { valid: false, error: "Le fichier doit être une vidéo" };
      }

      const maxSize = 2 * 1024 * 1024 * 1024; // 2GB
      if (file.size > maxSize) {
        return { valid: false, error: "Fichier trop volumineux (max 2GB)" };
      }

      const supportedTypes = [
        "video/mp4",
        "video/avi",
        "video/mov",
        "video/wmv",
        "video/flv",
        "video/webm",
        "video/mkv",
      ];

      if (!supportedTypes.includes(file.type)) {
        return { valid: false, error: "Format non supporté" };
      }

      return { valid: true };
    },
    []
  );

  // ==========================================
  // UPLOAD VIDÉO
  // ==========================================
  const handleVideoUpload = useCallback(
    async (file: File) => {
      const validation = validateVideoFile(file);

      if (!validation.valid) {
        setLocalStatus("error");
        setLocalMessage(validation.error || "Fichier invalide");
        return;
      }

      try {
        setLocalStatus("uploading");
        setUploadProgress(0);
        setLocalMessage("Préparation de l'upload...");
        edit.clearError();

        // Progress simulation plus réaliste
        const progressInterval = setInterval(() => {
          setUploadProgress((prev) => {
            if (prev >= 75) {
              clearInterval(progressInterval);
              setLocalMessage("Traitement par Mux en cours...");
              return 75;
            }
            const newProgress = prev + 12;
            setLocalMessage(`Upload en cours... ${newProgress}%`);
            return newProgress;
          });
        }, 600);

        try {
          // Appel API simplifié
          if (videoData.hasVideo) {
            await episodes.replaceVideo(formationId, episodeId, file);
          } else {
            await episodes.updateVideo(formationId, episodeId, file);
          }

          clearInterval(progressInterval);
          setUploadProgress(100);
          setLocalStatus("success");
          setLocalMessage(
            videoData.hasVideo
              ? "Vidéo remplacée avec succès !"
              : "Vidéo uploadée avec succès !"
          );

          // Fermeture après succès
          setTimeout(() => {
            setLocalStatus("idle");
            setLocalMessage("");
            setUploadProgress(0);
            onClose();

          }, 2000);
        } catch (apiError) {
          clearInterval(progressInterval);
          throw apiError;
        }
      } catch (error) {
        setLocalStatus("error");
        setUploadProgress(0);

        const errorMessage =
          error instanceof Error ? error.message : "Erreur inconnue";

        console.error("❌ Upload error:", {
          error,
          message: errorMessage,
          stack: error instanceof Error ? error.stack : undefined,
        });

        if (errorMessage.includes("Données d'upload manquantes")) {
          setLocalMessage(
            "Erreur de configuration Mux. Vérifiez vos variables d'environnement."
          );
        } else if (errorMessage.includes("Erreur création upload URL")) {
          setLocalMessage(
            "Impossible de créer l'URL d'upload. Vérifiez votre configuration Mux."
          );
        } else if (errorMessage.includes("Échec upload Mux")) {
          setLocalMessage(
            "Erreur lors de l'envoi vers Mux. Réessayez dans quelques minutes."
          );
        } else if (
          errorMessage.includes("authentication") ||
          errorMessage.includes("unauthorized")
        ) {
          setLocalMessage(
            "Erreur d'authentification Mux. Vérifiez vos clés API."
          );
        } else if (
          errorMessage.includes("Network Error") ||
          errorMessage.includes("fetch")
        ) {
          setLocalMessage(
            "Erreur de connexion. Vérifiez votre connexion internet."
          );
        } else if (errorMessage.includes("cors")) {
          setLocalMessage(
            "Erreur CORS. Vérifiez la configuration de votre domaine."
          );
        } else {
          setLocalMessage(
            `Erreur: ${errorMessage.length > 100
              ? errorMessage.substring(0, 100) + "..."
              : errorMessage
            }`
          );
        }

        setTimeout(() => {
          if (localStatus === "error") {
            setLocalMessage((prev) => prev + " - Vous pouvez réessayer.");
          }
        }, 3000);
      }
    },
    [
      validateVideoFile,
      videoData.hasVideo,
      episodes,
      formationId,
      episodeId,
      onClose,
      localStatus,
    ]
  );

  // ==========================================
  // SUPPRESSION VIDÉO
  // ==========================================
  const handleRemoveVideo = useCallback(async () => {
    try {
      setLocalStatus("uploading");
      setLocalMessage("Suppression en cours...");

      await episodes.removeVideo(formationId, episodeId);

      setLocalStatus("success");
      setLocalMessage("Vidéo supprimée avec succès !");

      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (error) {
      setLocalStatus("error");
      setLocalMessage("Erreur lors de la suppression");
      console.error("❌ Remove error:", error);
    }
  }, [episodes, formationId, episodeId, onClose]);

  // ==========================================
  // VÉRIFICATION STATUT
  // ==========================================
  const handleCheckStatus = useCallback(async () => {
    if (!videoData.muxAssetId) return;

    try {
      setLocalStatus("uploading");
      setLocalMessage("Vérification...");

      const status = await episodes.checkVideoStatus(
        formationId,
        episodeId,
        videoData.muxAssetId
      );

      setLocalStatus("success");
      setLocalMessage(
        status.ready ? "Vidéo prête !" : `Statut: ${status.status}`
      );

      setTimeout(() => {
        setLocalStatus("idle");
        setLocalMessage("");
      }, 3000);
    } catch (error) {
      setLocalStatus("error");
      setLocalMessage("Erreur lors de la vérification");
      console.error("❌ Status check error:", error);
    }
  }, [episodes, formationId, episodeId, videoData.muxAssetId]);

  // ==========================================
  // DRAG & DROP + CLICK = ZONE UNIQUE
  // ==========================================
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: useCallback(
      (acceptedFiles: File[]) => {
        if (acceptedFiles.length > 0) {
          handleVideoUpload(acceptedFiles[0]);
        }
      },
      [handleVideoUpload]
    ),
    accept: {
      "video/*": [".mp4", ".avi", ".mov", ".wmv", ".flv", ".webm", ".mkv"],
    },
    multiple: false,
    disabled: isLoading || localStatus === "uploading",
    // ✅ noClick: false par défaut = on peut cliquer ET drag & drop !
  });



  // ==========================================
  // GESTION VTT
  // ==========================================
  const handleVttFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.type !== 'text/vtt' && !file.name.toLowerCase().endsWith('.vtt')) {
        setVttStatus("error");
        setVttMessage("Le fichier doit être au format VTT");
        return;
      }
      setVttFile(file);
      setVttStatus("idle");
      setVttMessage(`Fichier sélectionné: ${file.name}`);
    }
  }, []);

  const handleVttUpload = useCallback(async () => {
    if (!vttFile) return;

    try {
      setVttStatus("uploading");
      setVttMessage("Upload du fichier VTT...");

      await episodes.updateVtt(formationId, episodeId, vttFile);

      setVttStatus("success");
      setVttMessage("Fichier VTT uploadé avec succès !");
      setVttFile(null);

      // Reset input file
      const fileInput = document.querySelector('input[type="file"][accept=".vtt"]') as HTMLInputElement;
      if (fileInput) fileInput.value = '';

    } catch (error) {
      setVttStatus("error");
      setVttMessage("Erreur lors de l'upload du VTT");
      console.error("❌ VTT upload error:", error);
    }
  }, [vttFile, episodes, formationId, episodeId]);

  const handleVttRemove = useCallback(async () => {
    if (!confirm("Supprimer le fichier VTT des chapitres ?")) return;

    try {
      setVttStatus("uploading");
      setVttMessage("Suppression du VTT...");

      await episodes.removeVtt(formationId, episodeId);

      setVttStatus("success");
      setVttMessage("Fichier VTT supprimé avec succès !");

    } catch (error) {
      setVttStatus("error");
      setVttMessage("Erreur lors de la suppression du VTT");
      console.error("❌ VTT remove error:", error);
    }
  }, [episodes, formationId, episodeId]);

  if (!isOpen) return null;

  const showProgress = localStatus === "uploading";
  const showSuccess = localStatus === "success";
  const showError = localStatus === "error" || errorState.hasError;
  const isDisabled = isLoading || localStatus === "uploading";

  return (
<AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.2 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={onClose}
      >
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

        {/* Modal */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="relative bg-[#0f0f0f] border border-gray-800/50 rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden shadow-2xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header du modal */}
          <div className="flex items-center justify-between py-6 px-8 border-b border-gray-800/50 bg-gradient-to-r from-gray-900/50 to-gray-800/30">
            <div className="flex-1">
              <h2 className="text-white text-2xl font-bold flex items-center gap-3">
                <div className="p-2 bg-blue-600/20 rounded-lg">
                  <VideoIcon className="w-6 h-6 text-blue-400" />
                </div>
                Gestion de la vidéo
              </h2>
              <p className="text-gray-400 text-sm mt-2 ml-14">{videoData.title}</p>
            </div>

            <button
              onClick={onClose}
              disabled={isDisabled}
              className="p-3 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors disabled:opacity-50"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

      

          {/* Navigation Tabs */}
          <div className=" py-0 border-b border-gray-800/30">
            <nav className="flex space-x-0">
              <button
                onClick={() => setActiveTab("video")}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "video"
                    ? "border-blue-500 text-blue-400 bg-blue-500/5"
                    : "border-transparent text-gray-400 hover:text-gray-300 hover:bg-gray-800/30"
                }`}
              >
                <div className="flex items-center gap-2">
                  <VideoIcon className="w-4 h-4" />
                  Gestion vidéo
                </div>
              </button>
              <button
                onClick={() => setActiveTab("chapters")}
                className={`px-6 py-4 text-sm font-medium border-b-2 transition-colors ${
                  activeTab === "chapters"
                    ? "border-purple-500 text-purple-400 bg-purple-500/5"
                    : "border-transparent text-gray-400 hover:text-gray-300 hover:bg-gray-800/30"
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Chapitres VTT
                </div>
              </button>
            </nav>
          </div>

          {/* Contenu scrollable */}
          <div className="max-h-[60vh] overflow-y-auto">
            <div className="p-8">
              {/* Onglet Vidéo */}
              {activeTab === "video" && (
                <div className="space-y-8">
                  {/* Section Upload */}
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-3">
                      <div className="w-2 h-6 bg-blue-500 rounded-full"></div>
                      {videoData.hasVideo ? "Remplacer la vidéo" : "Ajouter une vidéo"}
                    </h3>

                    {localStatus === "idle" && (
                      <div
                        {...getRootProps()}
                        className={`
                          border-2 border-dashed rounded-lg p-6 text-center transition-all duration-300 cursor-pointer
                          ${isDragActive 
                            ? "border-blue-500 bg-blue-500/10 scale-[1.02]" 
                            : "border-gray-700 hover:border-gray-600 hover:bg-gray-900/50"
                          }
                          ${isDisabled ? "opacity-50 pointer-events-none" : ""}
                        `}
                      >
                        <input {...getInputProps()} />
                        <div className="space-y-4">
                          <div className="mx-auto w-12 h-12 bg-gray-800 rounded-xl flex items-center justify-center">
                            <Upload size={24} className="text-gray-400" />
                          </div>
                          
                          <div className="space-y-2">
                            <p className="text-white font-semibold text-lg">
                              {videoData.hasVideo ? "Remplacer la vidéo" : "Télécharger votre vidéo"}
                            </p>
                            <p className="text-gray-400 text-sm">
                              Glissez votre fichier ici ou cliquez pour sélectionner
                            </p>
                            <p className="text-gray-500 text-xs">
                              Formats supportés: MP4, AVI, MOV, WebM • Maximum 2GB
                            </p>
                          </div>

                          <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600/20 text-blue-400 rounded-md border border-blue-500/30 hover:bg-blue-600/30 transition-colors">
                            <Upload className="w-4 h-4" />
                            <span className="font-medium text-sm">
                              {videoData.hasVideo ? "Choisir nouvelle vidéo" : "Parcourir les fichiers"}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* États d'upload */}
                    {showProgress && (
                      <div className="bg-gray-900/50 border border-gray-700 rounded-xl p-8 text-center">
                        <div className="space-y-6">
                          <div className="mx-auto w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center">
                            <RefreshCw size={32} className="text-blue-500 animate-spin" />
                          </div>
                          <div className="space-y-3">
                            <div className="text-white font-semibold text-lg">{localMessage}</div>
                            <div className="w-full bg-gray-800 rounded-full h-4">
                              <div
                                className="bg-gradient-to-r from-blue-500 to-blue-400 h-4 rounded-full transition-all duration-500"
                                style={{ width: `${uploadProgress}%` }}
                              />
                            </div>
                            <div className="text-blue-400 font-mono text-lg">{uploadProgress}%</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {showSuccess && (
                      <div className="bg-green-900/20 border border-green-500/30 rounded-xl p-8 text-center">
                        <div className="space-y-4">
                          <div className="mx-auto w-16 h-16 bg-green-600/20 rounded-2xl flex items-center justify-center">
                            <Check size={32} className="text-green-500" />
                          </div>
                          <div className="text-green-400 font-semibold text-lg">{localMessage}</div>
                        </div>
                      </div>
                    )}

                    {showError && (
                      <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-8 text-center">
                        <div className="space-y-4">
                          <div className="mx-auto w-16 h-16 bg-red-600/20 rounded-2xl flex items-center justify-center">
                            <AlertCircle size={32} className="text-red-500" />
                          </div>
                          <div className="text-red-400 font-semibold text-lg">
                            {localMessage || errorState.message || "Une erreur est survenue"}
                          </div>
                          <button
                            onClick={() => {
                              setLocalStatus("idle");
                              setLocalMessage("");
                              edit.clearError();
                            }}
                            className="text-blue-400 hover:text-blue-300 underline font-medium"
                          >
                            Réessayer
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions vidéo existante */}
                  {videoData.hasVideo && localStatus === "idle" && (
                    <div className="space-y-6">
                      <h3 className="text-lg font-semibold text-white flex items-center gap-3">
                        <div className="w-2 h-6 bg-orange-500 rounded-full"></div>
                        Actions disponibles
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {videoData.muxAssetId && (
                          <motion.button
                            onClick={handleCheckStatus}
                            disabled={isDisabled}
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            className="flex items-center gap-3 px-6 py-4 bg-blue-600/10 text-blue-400 border border-blue-500/30 rounded-xl hover:bg-blue-600/20 transition-colors disabled:opacity-50"
                          >
                            <RefreshCw size={20} />
                            <span className="font-medium">Vérifier statut</span>
                          </motion.button>
                        )}

                        <motion.button
                          onClick={() => {
                            if (confirm("Supprimer définitivement cette vidéo ?")) {
                              handleRemoveVideo();
                            }
                          }}
                          disabled={isDisabled}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="flex items-center gap-3 px-6 py-4 bg-red-600/10 text-red-400 border border-red-500/30 rounded-xl hover:bg-red-600/20 transition-colors disabled:opacity-50"
                        >
                          <Trash2 size={20} />
                          <span className="font-medium">Supprimer vidéo</span>
                        </motion.button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Onglet Chapitres VTT */}
              {activeTab === "chapters" && (
                <div className="space-y-8">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-3">
                      <div className="w-2 h-6 bg-purple-500 rounded-full"></div>
                      Gestion des chapitres
                    </h3>

                    {/* État initial VTT */}
                    {vttStatus === "idle" && !vttFile && (
                      <div className="space-y-6">
                        <div className="bg-gray-900/30 border border-gray-700 rounded-xl p-6">
                          <label className="block text-white font-medium mb-4">
                            Fichier VTT des chapitres
                          </label>
                          <input
                            type="file"
                            accept=".vtt"
                            onChange={handleVttFileSelect}
                            disabled={isDisabled}
                            className="block w-full text-sm text-gray-300 file:mr-4 file:py-3 file:px-6 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-purple-600/20 file:text-purple-400 hover:file:bg-purple-600/30 disabled:opacity-50 file:transition-colors"
                          />
                          <p className="text-gray-500 text-sm mt-3">
                            Sélectionnez un fichier .vtt pour ajouter des chapitres à votre vidéo
                          </p>
                        </div>

             
                      </div>
                    )}

                    {/* Fichier VTT sélectionné */}
                    {vttFile && vttStatus === "idle" && (
                      <div className="bg-purple-900/20 border border-purple-500/30 rounded-xl p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="p-2 bg-purple-600/20 rounded-lg">
                              <FileText className="w-5 h-5 text-purple-400" />
                            </div>
                            <div className="space-y-2 mt-2">
                              <span className="text-white font-medium block">{vttFile.name}</span>
                              <span className="text-gray-400 text-sm">{(vttFile.size / 1024).toFixed(1)} KB</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex gap-3">
                          <button
                            onClick={handleVttUpload}
                            disabled={isDisabled}
                            className="flex-1 px-4 py-3 bg-purple-600 text-white font-medium rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
                          >
                            Télécharger le fichier
                          </button>
                          <button
                            onClick={() => {
                              setVttFile(null);
                              setVttMessage("");
                            }}
                            disabled={isDisabled}
                            className="px-4 py-3 bg-gray-700 text-gray-300 font-medium rounded-lg hover:bg-gray-600 disabled:opacity-50 transition-colors"
                          >
                            Annuler
                          </button>
                        </div>
                      </div>
                    )}

                    {/* États VTT */}
                    {vttStatus === "uploading" && (
                      <div className="bg-purple-900/10 border border-purple-500/30 rounded-xl p-6">
                        <div className="flex items-center gap-4">
                          <RefreshCw className="w-6 h-6 text-purple-500 animate-spin" />
                          <div className="space-y-2 mt-2">
                            <div className="text-white font-medium">Upload en cours...</div>
                            <div className="text-purple-400 text-sm">{vttMessage}</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {vttStatus === "success" && (
                      <div className="bg-green-900/20 border border-green-500/30 rounded-xl p-6">
                        <div className="flex items-center gap-4 ">
                          <div className="p-2 bg-green-600/20 rounded-lg">
                            <Check className="w-6 h-6 text-green-500" />
                          </div>
                          <div className="space-y-2 mt-2">
                            <div className="text-green-400 font-medium">Succès !</div>
                            <div className="text-gray-300 text-sm">{vttMessage}</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {vttStatus === "error" && (
                      <div className="bg-red-900/20 border border-red-500/30 rounded-xl p-6">
                        <div className="flex items-center gap-4">
                          <div className="p-2 bg-red-600/20 rounded-lg">
                            <AlertCircle className="w-6 h-6 text-red-500" />
                          </div>
                          <div className="space-y-2 mt-2">
                            <div className="text-red-400 font-medium">Erreur</div>
                            <div className="text-gray-300 text-sm">{vttMessage}</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action suppression VTT */}
                    {vttStatus === "idle" && !vttFile && (
                      <div className="bg-gray-900/30 border border-gray-700 rounded-xl p-6 mt-5">
                        <h4 className="text-white font-medium mb-4">Actions disponibles</h4>
                        <button
                          onClick={handleVttRemove}
                          disabled={isDisabled}
                          className="flex items-center gap-3 px-6 py-3 bg-red-600/10 text-red-400 border border-red-500/30 rounded-lg hover:bg-red-600/20 transition-colors disabled:opacity-50"
                        >
                          <Trash2 className="w-5 h-5" />
                          <span className="font-medium">Supprimer VTT existant</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ==========================================
// BOUTON GESTIONNAIRE VIDÉO
// ==========================================

export function VideoManagerButton({
  formationId,
  episodeId,
  videoData,
  className = "",
}: VideoManagerButtonProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false); // ✅ État pour éviter les réouvertures

  const { isEditMode, selectors } = useEditionStore();
  const canEdit = selectors.canEdit();

  const handleOpenModal = useCallback(() => {
    if (canEdit && !isClosing) {
      // ✅ Vérifier qu'on n'est pas en train de fermer
      setIsModalOpen(true);
    }
  }, [canEdit, isClosing]);

  const handleCloseModal = useCallback(() => {
    setIsClosing(true);
    setIsModalOpen(false);
    // Reset après un délai pour éviter les clicks multiples
    setTimeout(() => {
      setIsClosing(false);
    }, 500);
  }, []);

  // ✅ Effet pour nettoyer l'état de fermeture
  useEffect(() => {
    if (!isModalOpen && isClosing) {
      const timeout = setTimeout(() => {
        setIsClosing(false);
      }, 300);
      return () => clearTimeout(timeout);
    }
  }, [isModalOpen, isClosing]);

  // Mode lecture - version compacte
  if (!isEditMode) {
    return (
      <div className="flex items-center gap-2 text-gray-400 text-sm">
        <VideoIcon size={16} />
        <span>{videoData.hasVideo ? "Vidéo disponible" : "Aucune vidéo"}</span>
        {videoData.hasVideo && (
          <div className="w-2 h-2 bg-green-500 rounded-full" />
        )}
      </div>
    );
  }

  // Mode édition - bouton cohérent avec votre design
  return (
    <>
      <div className="flex items-center gap-2 w-full px-5 py-4">
        <motion.button
          whileHover={canEdit && !isClosing ? { scale: 1.02 } : {}} // ✅ Pas d'animation si en cours de fermeture
          whileTap={canEdit && !isClosing ? { scale: 0.98 } : {}}
          onClick={handleOpenModal}
          disabled={!canEdit || isClosing} // ✅ Désactivé si en cours de fermeture
          className={`
          flex items-center gap-2 w-auto bg-green-500/40 p-3 text-white/70 hover:text-white hover:bg-white/10 transition-all duration-200 rounded border-2 border-dashed border-white/20 hover:border-white/40
          ${!canEdit || isClosing ? "opacity-50 cursor-not-allowed" : ""}
          ${className}
        `}
          title={
            canEdit
              ? "Gérer la vidéo de cet épisode"
              : "Édition en cours ailleurs"
          }
        >
          <VideoIcon size={20} className="text-white/50" />
          <span className="font-medium">
            {videoData.hasVideo ? "Modifier vidéo" : "Ajouter vidéo"}
          </span>
          {videoData.hasVideo && (
            <div className="w-2 h-2 bg-green-500 rounded-full ml-auto" />
          )}
        </motion.button>
        {/* Modal */}
        {isModalOpen && ( // ✅ Rendu conditionnel pour éviter les problèmes
          <VideoManagerModal
            isOpen={isModalOpen}
            onClose={handleCloseModal}
            formationId={formationId}
            episodeId={episodeId}
            videoData={videoData}
          />
        )}{" "}
      </div>
    </>
  );
}
