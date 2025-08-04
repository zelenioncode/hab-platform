/**
 * HOOK DE DEBOUNCING POUR OPTIMISER LES APPELS
 * 
 * Évite le spam d'appels lors de la saisie
 */

import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

/**
 * HOOK POUR LES APPELS OPTIMISÉS À SUPABASE
 */
export function useOptimizedSupabaseCall<T>(
  callback: (value: T) => Promise<void>,
  delay: number = 500
) {
  const [pendingValue, setPendingValue] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const debouncedValue = useDebounce(pendingValue, delay);

  useEffect(() => {
    if (debouncedValue !== null) {
      setIsLoading(true);
      callback(debouncedValue)
        .then(() => {
          console.log('✅ Appel optimisé réussi');
        })
        .catch((error) => {
          console.error('❌ Erreur appel optimisé:', error);
        })
        .finally(() => {
          setIsLoading(false);
          setPendingValue(null);
        });
    }
  }, [debouncedValue, callback]);

  const triggerCall = (value: T) => {
    setPendingValue(value);
  };

  return { triggerCall, isLoading };
} 