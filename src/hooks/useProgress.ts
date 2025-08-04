
/**
 * Convertit un temps au format "HH:MM:SS" en secondes
 */
export const timeStringToSeconds = (timeString: string): number => {
  if (!timeString || typeof timeString !== "string") return 0;

  const parts = timeString.split(":").map(Number);

  if (parts.length === 3 && parts.every((part) => !isNaN(part))) {
    return parts[0] * 3600 + parts[1] * 60 + parts[2];
  }

  if (parts.length === 2 && parts.every((part) => !isNaN(part))) {
    return parts[0] * 60 + parts[1];
  }

  return 0;
};

/**
 * Convertit des secondes en format "HH:MM:SS"
 */
export const secondsToTimeString = (seconds: number): string => {
  if (!seconds || isNaN(seconds) || seconds < 0) return "00:00:00";

  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
};

// ✅ Fonction calculateEpisodeProgress corrigée pour gérer les valeurs null
export function calculateEpisodeProgress(progress: string | null, duration: string | null): number {
  try {
    // ✅ Vérification des valeurs null/undefined
    if (!progress || !duration || progress === 'null' || duration === 'null') {
      return 0;
    }

    // ✅ Normalisation des chaînes
    const cleanProgress = progress.toString().trim();
    const cleanDuration = duration.toString().trim();

    // ✅ Vérification des chaînes vides
    if (!cleanProgress || !cleanDuration) {
      return 0;
    }

    // Fonction helper pour convertir le temps en secondes
    const timeToSeconds = (timeStr: string): number => {
      // Gérer les pourcentages (ex: "45%")
      if (timeStr.includes('%')) {
        const percent = parseFloat(timeStr.replace('%', ''));
        return isNaN(percent) ? 0 : percent;
      }

      // Gérer les formats de temps (ex: "1:30", "01:30:45", "90s", "1.5min")
      if (timeStr.includes(':')) {
        // Format HH:MM:SS ou MM:SS
        const parts = timeStr.split(':').map(part => parseInt(part, 10));
        if (parts.length === 2) {
          // MM:SS
          return (parts[0] * 60) + parts[1];
        } else if (parts.length === 3) {
          // HH:MM:SS
          return (parts[0] * 3600) + (parts[1] * 60) + parts[2];
        }
      }

      // Gérer les suffixes (s, min, h)
      if (timeStr.includes('s') && !timeStr.includes('min')) {
        // Secondes (ex: "90s")
        return parseFloat(timeStr.replace('s', '')) || 0;
      }

      if (timeStr.includes('min')) {
        // Minutes (ex: "1.5min")
        return (parseFloat(timeStr.replace('min', '')) || 0) * 60;
      }

      if (timeStr.includes('h')) {
        // Heures (ex: "1.5h")
        return (parseFloat(timeStr.replace('h', '')) || 0) * 3600;
      }

      // Si c'est juste un nombre, on assume que c'est en secondes
      const numValue = parseFloat(timeStr);
      return isNaN(numValue) ? 0 : numValue;
    };

    const progressSeconds = timeToSeconds(cleanProgress);
    const durationSeconds = timeToSeconds(cleanDuration);

    // ✅ Si progress est déjà un pourcentage, le retourner directement
    if (cleanProgress.includes('%')) {
      return Math.min(Math.max(progressSeconds, 0), 100);
    }

    // ✅ Calcul du pourcentage avec protection division par zéro
    if (durationSeconds === 0) {
      return 0;
    }

    const percentage = (progressSeconds / durationSeconds) * 100;
    
    // ✅ S'assurer que le résultat est entre 0 et 100
    return Math.min(Math.max(percentage, 0), 100);

  } catch (error) {
    console.warn('❌ Error calculating episode progress:', error, { progress, duration });
    return 0;
  }
}

