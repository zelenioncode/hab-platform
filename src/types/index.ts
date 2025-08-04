/* eslint-disable @typescript-eslint/no-explicit-any */


/**
 *  TYPES POUR LES DONNEES DE LA FORMATION
 */

export interface FormationsUnifiedPlayerData {
    id: string;
    title: string;
    description: string;
    poster: string;
    backdrop: string;
    currentPlayback: {
        seasonNumber: number;
        episodeNumber: number;
        currentTime: number;
        episodeId: string;
    };
    seasons:{
        id: string;
        number: number;
        title: string;
        description: string;
        poster: string;
        formation_id?: string;
        episodes:{
            id: string;
            number: number;
            title: string;
            synopsis: string;
            duration: string;
            thumbnail: string;
            videoUrl: string;
            progress: string;
            releaseDate: string;
            isCompleted: boolean;
            idRecap: boolean;
            season_id?: string; 
            chapters_vtt: string | null;    
        }[];
    }[];

    documents:{
        id: string;
        name: string;
        description: string;
        type: "documents" | "images" | "videos";
        downloadUrl: string;
    }[];

    objectives:{
        id: string;
        title: string;
        description: string;
        isCompleted: boolean;
        season_id: string;
        formation_id?: string;  
        order_index?: number;
    }[];
}

export interface AllFormationsData {
    formations: FormationsUnifiedPlayerData[];
}

export type CurrentPlayback = FormationsUnifiedPlayerData['currentPlayback'];

export type Season = FormationsUnifiedPlayerData['seasons'][0];

export type Episode = FormationsUnifiedPlayerData['seasons'][0]['episodes'][0];

export type Document = FormationsUnifiedPlayerData['documents'][0];

export type Objective = FormationsUnifiedPlayerData['objectives'][0];

export type Formation = FormationsUnifiedPlayerData;

export interface CurrentEpisodeInfo {
    episode: FormationsUnifiedPlayerData['seasons'][0]['episodes'][0];
    season: FormationsUnifiedPlayerData['seasons'][0];
    seasonIndex: number;
    episodeIndex: number;
}

export interface PlayerProps{
    data: FormationsUnifiedPlayerData;
    className?: string;
    hotkeys?: boolean;
    defaultSubtitles?: boolean;
    currentEpisodeId: string;
    initialSeasonIndex: number;
    initialEpisodeIndex: number;
}
/**
 *  TYPES POUR LE STORE
 */

export interface NextEpisode {
    episode: Episode | null;
    season: Season | null;
}

export interface MainState {
    data: FormationsUnifiedPlayerData | null;
    navigation: {
        nextEpisode: NextEpisode | null;
    };
    currentPlayback: CurrentPlayback | null;
    currentEpisodeId: string | null; 
    seasonsMenu: {
        selectedSeasonIndex: number | null;
        selectedEpisodeIndex: number | null;
        viewMode: 'seasons' | 'chapters';
    };

    objectivesModal :{
        objectives: Objective[];
    };
    speedMenu:{
        isOpen: boolean;
        playbackRate: number;
    };
    modalsState: {
        isAnyModalOpen: boolean;
        openModals: string[];
    };
}

export interface MainActions {
    setData: (data: FormationsUnifiedPlayerData) => void
    setCurrentEpisodeId: (episodeId: string) => void;
    setNavigationNextEpisode: (nextEpisode: NextEpisode) => void;
    setCurrentPlayback: (seasonNumber: number, episodeNumber: number, currentTime: number, episodeId?: string) => void;
    goToNextEpisode: () => void;
    updateCurrentTime: (currentTime: number) => void;

    selectSeason: (seasonIndex: number) => void;
    selectEpisode: (episodeIndex: number) => void;
    returnToSeasons: () => void;

    toggleObjectivesModal: (objectiveId: Objective['id']) => void;  
    
    getCurrentEpisode: () => CurrentEpisodeInfo | null;
    getSelectedSeason: () => Season | null;
    
    // ✅ NOUVEAU : Méthode pour rafraîchir les données
    // refreshData: (formationId: string) => Promise<{ success: boolean; data?: FormationsUnifiedPlayerData; error?: string }>;
    
    // Speed menu actions
    toggleSpeedMenu: () => void;
    closeSpeedMenu: () => void;
    updatePlaybackState: ({ playbackRate }: { playbackRate: number }) => void;

    openModal: (modalId: string) => void;
    closeModal: (modalId: string) => void;
    isModalOpen: (modalId: string) => boolean;
    isAnyModalOpen: () => boolean;
}

export type ActionType = 
    | "SET_DATA"
    | "SET_CURRENT_EPISODE_ID"
    | "SET_NAVIGATION_NEXT_EPISODE"
    | "SET_CURRENT_PLAYBACK"



    | "GO_TO_NEXT_EPISODE"
    | "UPDATE_CURRENT_TIME"

    | "SELECT_SEASON"
    | "SELECT_EPISODE"
    | "RETURN_TO_SEASONS"

    | "TOGGLE_OBJECTIVES_MODAL"

    | "TOGGLE_SPEED_MENU"
    | "CLOSE_SPEED_MENU"
    | "UPDATE_PLAYBACK_RATE"

    | "TOGGLE_MODAL"
    | "CLOSE_MODAL"


export interface Action {
    type: ActionType;   
    payload?: any;
}

// ✅ NOUVEAU : Types pour la base de données
export interface DatabaseEpisode {
    id: string;
    number: number;
    title: string;
    synopsis: string;
    duration: string;
    thumbnail: string;
    video_url: string; // ✅ Nom de colonne en base
    progress: string;
    release_date: string; // ✅ Nom de colonne en base
    is_completed: boolean; // ✅ Nom de colonne en base
    id_recap: boolean; // ✅ Nom de colonne en base
    season_id: string;
    created_at?: string;
    updated_at?: string;
    chapters_vtt?: string | null;
}

export interface DatabaseSeason {
    id: string;
    number: number;
    title: string;
    description: string;
    poster: string;
    formation_id: string;
    created_at?: string;
    updated_at?: string;
}

export interface DatabaseObjective {
    id: string;
    title: string;
    description: string;
    is_completed: boolean; // ✅ Nom de colonne en base
    formation_id: string;
    order_index: number;
    created_at?: string;
    updated_at?: string;
}


