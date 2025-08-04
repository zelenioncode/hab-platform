/**
 * TYPES POUR LE SYSTÈME D'ÉDITION INLINE
 */

import { Episode, Season, Objective, Document } from "@/types";

// État d'édition pour chaque élément
export interface EditState {
  isEditing: boolean;
  elementId: string | null;
  elementType: EditElementType | null;
  originalValue: unknown;
  currentValue: unknown;
}

// Types d'éléments éditables
export type EditElementType = 
  | 'episode-title'
  | 'episode-synopsis'
  | 'episode-duration'
  | 'episode-thumbnail'
  | 'episode-videoUrl'
  | 'season-title'
  | 'season-description'
  | 'formation-title'
  | 'formation-description'
  | 'objective-title'
  | 'objective-description'
  | 'document-name'
  | 'document-description';

// Actions d'édition
export type EditActionType = 
  | "START_EDITING"
  | "STOP_EDITING"
  | "UPDATE_VALUE"
  | "SAVE_CHANGES"
  | "CANCEL_EDITING"
  | "RESET_EDIT_STATE";

// Action pour le reducer d'édition
export interface EditAction {
  type: EditActionType;
  payload?: {
    elementId?: string;
    elementType?: EditElementType;
    value?: unknown;
    originalValue?: unknown;
  };
}

// État global du store d'édition
export interface EditionState {
  editState: EditState;
  isEditMode: boolean;
  hasUnsavedChanges: boolean;
  pendingChanges: Record<string, unknown>;
  currentFormationId: string | null; // ✅ NOUVEAU
}

// Actions du store d'édition
export interface EditionActions {
  // Gestion de l'ID de formation
  setCurrentFormationId: (formationId: string) => void; // ✅ NOUVEAU
  
  // Gestion du mode édition
  toggleEditMode: () => void;
  setEditMode: (isEditMode: boolean) => void;
  
  // Gestion de l'édition inline
  startEditing: (elementId: string, elementType: EditElementType, originalValue: unknown) => void;
  stopEditing: () => void;
  updateEditValue: (value: unknown) => void;
  saveChanges: () => void;
  cancelEditing: () => void;
  
  // Gestion des changements
  addPendingChange: (elementId: string, value: unknown) => void;
  removePendingChange: (elementId: string) => void;
  clearPendingChanges: () => void;
  
  // Actions CRUD pour la synchronisation avec mainStore
  // Formations
  updateFormationTitle: (newTitle: string) => Promise<void>;
  
  // Saisons
  updateSeasonTitle: (seasonIndex: number, newTitle: string) => Promise<void>;
  addSeason: () => Promise<void>;
  deleteSeason: (seasonIndex: number) => Promise<void>;
  
  // Épisodes
  updateEpisode: (seasonIndex: number, episodeIndex: number, updates: Partial<Episode>) => Promise<void>;
  addEpisode: (seasonIndex: number) => Promise<void>;
  deleteEpisode: (seasonIndex: number, episodeIndex: number) => Promise<void>;
  
  // Objectifs
  updateObjective: (objectiveId: string, updates: Partial<Objective>) => Promise<void>;
  addObjective: () => Promise<void>;
  deleteObjective: (objectiveId: string) => Promise<void>;
  toggleObjective: (objectiveId: string) => Promise<void>;
  
  // Documents
  updateDocument: (documentId: string, updates: Partial<Document>) => Promise<void>;
  addDocument: (type: "documents" | "images" | "videos") => Promise<void>;
  deleteDocument: (documentId: string) => Promise<void>;
  
  // Utilitaires
  isElementEditing: (elementId: string) => boolean;
  getCurrentEditValue: () => unknown;
}

// Props pour les composants éditables
export interface EditableProps {
  elementId: string;
  elementType: EditElementType;
  value: unknown;
  onValueChange?: (newValue: unknown) => void;
  className?: string;
  children?: React.ReactNode;
}

// Configuration pour les éléments éditables
export interface EditableConfig {
  elementId: string;
  elementType: EditElementType;
  validation?: (value: unknown) => boolean;
  transform?: (value: unknown) => unknown;
  placeholder?: string;
}



