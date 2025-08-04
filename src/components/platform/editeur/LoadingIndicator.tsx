"use client";

import React from "react";

interface LoadingIndicatorProps {
  className?: string;
}

export default function LoadingIndicator({ className = "" }: LoadingIndicatorProps) {
  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black/50 ${className}`}>
      <div className="flex flex-col items-center space-y-4">
        {/* Spinner animé */}
        <div className="relative">
          <div className="w-12 h-12 border-4 border-white/20 border-t-white rounded-full animate-spin"></div>
        </div>
        
        {/* Texte de chargement */}
        <div className="text-white text-lg font-medium">
          Chargement en cours...
        </div>
        
        {/* Indicateur de mode édition */}
        <div className="text-white/70 text-sm">
          Mode édition activé
        </div>
      </div>
    </div>
  );
} 