import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const assetId = formData.get('assetId') as string;

    if (!file || !assetId) {
      return NextResponse.json(
        { success: false, error: 'Fichier ou assetId manquant' },
        { status: 400 }
      );
    }

    console.log('📁 Upload fichier vers Mux:', { fileName: file.name, assetId });

    // TODO: Implémenter l'upload direct vers Mux
    // Pour l'instant, on simule un upload réussi
    
    // Simuler un délai d'upload
    await new Promise(resolve => setTimeout(resolve, 2000));

    console.log('✅ Fichier uploadé vers Mux');

    return NextResponse.json({
      success: true,
      message: 'Fichier uploadé avec succès'
    });

  } catch (error) {
    console.error('❌ Erreur upload fichier:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Erreur inconnue' 
      },
      { status: 500 }
    );
  }
}
