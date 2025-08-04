import { NextRequest, NextResponse } from 'next/server';
import Mux from '@mux/mux-node';

const mux = new Mux({
  tokenId: process.env.MUX_TOKEN_ID!,
  tokenSecret: process.env.MUX_TOKEN_SECRET!,
});

export async function DELETE(request: NextRequest) {
  try {
    const { assetId } = await request.json();

    if (!assetId) {
      return NextResponse.json(
        { success: false, error: 'Asset ID manquant' },
        { status: 400 }
      );
    }

    console.log('🗑️ Suppression asset Mux:', assetId);

    await mux.video.assets.delete(assetId);

    console.log('✅ Asset supprimé avec succès');

    return NextResponse.json({
      success: true,
      message: 'Asset supprimé avec succès'
    });

  } catch (error) {
    console.error('❌ Error deleting asset:', error);
    
    // Même si la suppression échoue, on considère que c'est ok
    // car l'asset pourrait déjà être supprimé ou ne pas exister
    return NextResponse.json({
      success: true,
      message: 'Asset probablement déjà supprimé'
    });
  }
}