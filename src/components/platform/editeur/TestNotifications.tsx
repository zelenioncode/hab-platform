"use client";

import { showSuccess, showError, showInfo, showLoading } from "@/components/ui/sonner";

export default function TestNotifications() {
  const testNotifications = () => {
    // Test notification de chargement
    const loadingToast = showLoading('Test de chargement...');
    
    // Simuler une opération
    setTimeout(() => {
      showSuccess('Test réussi ! Les notifications fonctionnent.');
    }, 2000);
  };

  const testError = () => {
    showError('Test d\'erreur - Ceci est normal pour tester !');
  };

  const testInfo = () => {
    showInfo('Test d\'information - Les notifications sont opérationnelles !');
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
      <button
        onClick={testNotifications}
        className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
      >
        Test Succès
      </button>
      <button
        onClick={testError}
        className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
      >
        Test Erreur
      </button>
      <button
        onClick={testInfo}
        className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
      >
        Test Info
      </button>
    </div>
  );
} 