// ==========================================
// 📄 /app/api/mux/create-upload/route.ts - VERSION DEBUG
// ==========================================

import { NextRequest, NextResponse } from 'next/server';
import Mux from '@mux/mux-node';

const mux = new Mux({
  tokenId: process.env.MUX_TOKEN_ID!,
  tokenSecret: process.env.MUX_TOKEN_SECRET!,
});

export async function POST(request: NextRequest) {
  try {
    const { fileName, fileSize, mimeType, episodeId } = await request.json();

    console.log('📡 ===== DÉBUT CRÉATION MUX UPLOAD =====');
    console.log('Request params:', { fileName, fileSize, mimeType, episodeId });

    // Créer un upload URL
    const upload = await mux.video.uploads.create({
      cors_origin: process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000',
      new_asset_settings: {
        playback_policy: ['public'],
        encoding_tier: 'baseline',
      }
    });


    // ✅ RETOURNER EXACTEMENT ce que Mux donne
    const response = {
      success: true,
      uploadUrl: upload.url,
      uploadId: upload.id,
      assetId: upload.asset_id,
      // Pour debug : toutes les propriétés
      debug: {
        allKeys: Object.keys(upload),
        rawUpload: upload
      }
    };


    return NextResponse.json(response);

  } catch (error) {

    
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}