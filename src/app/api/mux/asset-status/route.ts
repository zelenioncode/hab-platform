// ==========================================
// 📄 /app/api/mux/upload-status/route.ts
// ==========================================

import { NextRequest, NextResponse } from 'next/server';
import Mux from '@mux/mux-node';

const mux = new Mux({
  tokenId: process.env.MUX_TOKEN_ID!,
  tokenSecret: process.env.MUX_TOKEN_SECRET!,
});

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const uploadId = searchParams.get('uploadId');

    if (!uploadId) {
      return NextResponse.json(
        { success: false, error: 'Upload ID manquant' },
        { status: 400 }
      );
    }

    console.log('🔍 Vérification statut upload:', uploadId);

    // Récupérer le statut de l'upload
    const upload = await mux.video.uploads.retrieve(uploadId);

    console.log('📊 Upload status:', {
      id: upload.id,
      status: upload.status,
      assetId: upload.asset_id,
      hasAssetId: !!upload.asset_id
    });

    return NextResponse.json({
      success: true,
      uploadId: upload.id,
      status: upload.status,
      assetId: upload.asset_id || null,
      hasAssetId: !!upload.asset_id
    });

  } catch (error) {
    console.error('❌ Error checking upload status:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      },
      { status: 500 }
    );
  }
}