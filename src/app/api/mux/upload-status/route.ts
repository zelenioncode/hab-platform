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
        { success: false, error: 'uploadId requis' },
        { status: 400 }
      );
    }

    console.log('📡 ===== VÉRIFICATION STATUT UPLOAD =====');
    console.log('UploadId:', uploadId);

    // Récupérer les informations de l'upload
    const upload = await mux.video.uploads.retrieve(uploadId);

    console.log('📡 ===== RÉPONSE MUX UPLOAD =====');
    console.log('Upload complet:', JSON.stringify(upload, null, 2));
    console.log('upload.asset_id:', upload.asset_id);
    console.log('upload.status:', upload.status);

    const response = {
      success: true,
      data: {
        upload_id: upload.id,
        asset_id: upload.asset_id,
        status: upload.status,
        ready: upload.asset_id !== null && upload.asset_id !== undefined
      }
    };

    console.log('✅ ===== RÉPONSE ENVOYÉE =====');
    console.log('Response:', JSON.stringify(response, null, 2));

    return NextResponse.json(response);

  } catch (error) {
    console.error('❌ ===== ERREUR VÉRIFICATION UPLOAD =====');
    console.error('Error:', error);
    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 