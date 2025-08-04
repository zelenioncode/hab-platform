import { NextRequest, NextResponse } from 'next/server';

const muxTokenId = process.env.MUX_TOKEN_ID!;
const muxTokenSecret = process.env.MUX_TOKEN_SECRET!;

export async function POST(request: NextRequest) {
  try {
    const { fileName, fileSize, mimeType, uploadUrl } = await request.json();

    console.log('�� Création asset Mux:', { fileName, fileSize, mimeType });

    // Créer l'asset via l'API Mux
    const response = await fetch('https://api.mux.com/video/v1/assets', {
      method: 'POST',
      headers: {
        'Authorization': `Basic ${Buffer.from(`${muxTokenId}:${muxTokenSecret}`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: [{
          url: uploadUrl // URL temporaire
        }],
        playback_policy: ['public'],
        mp4_support: 'standard'
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('❌ Erreur API Mux:', errorText);
      throw new Error(`Erreur API Mux: ${response.statusText}`);
    }

    const data = await response.json();
    
    console.log('✅ Asset créé:', data.id);

    return NextResponse.json({
      success: true,
      assetId: data.id,
      uploadUrl: data.upload_url
    });

  } catch (error) {
    console.error('❌ Erreur création asset:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Erreur inconnue' 
      },
      { status: 500 }
    );
  }
}
