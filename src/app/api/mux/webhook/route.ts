/* eslint-disable @typescript-eslint/no-explicit-any */
import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import Mux from '@mux/mux-node';
import crypto from 'crypto';

const WEBHOOK_SECRET = process.env.MUX_WEBHOOK_SECRET!;

const mux = new Mux({
  tokenId: process.env.MUX_TOKEN_ID!,
  tokenSecret: process.env.MUX_TOKEN_SECRET!,
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.text();
    const signature = request.headers.get('mux-signature');

    console.log('🔍 Debug webhook:');
    console.log('- Body length:', body.length);
    console.log('- Signature présente:', !!signature);
    console.log('- Secret configuré:', !!WEBHOOK_SECRET);

    // Vérifier la signature du webhook Mux
    if (WEBHOOK_SECRET && signature) {
      if (!verifyMuxSignature(body, signature, WEBHOOK_SECRET)) {
        console.error('❌ Invalid Mux signature');
        console.log('- Signature reçue:', signature);
        return NextResponse.json(
          { error: 'Invalid signature' },
          { status: 401 }
        );
      }
      console.log('✅ Signature Mux valide');
    } else {
      console.log('⚠️ Pas de vérification de signature (secret ou signature manquant)');
    }

    const event = JSON.parse(body);
    console.log('📨 Event reçu:', event.type);
    
    // Traiter les événements Mux
    switch (event.type) {
      case 'video.asset.ready':
        await handleAssetReady(event.data);
        break;
      
      case 'video.asset.errored':
        await handleAssetError(event.data);
        break;
      
      case 'video.upload.asset_created':
        await handleUploadCompleted(event.data);
        break;
      
      default:
        console.log(`⚠️ Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('❌ Error processing Mux webhook:', error);
    return NextResponse.json(
      { error: 'Webhook processing failed' },
      { status: 500 }
    );
  }
}

function verifyMuxSignature(payload: string, signature: string, secret: string): boolean {
  try {
    // Mux signature format: "t=timestamp,v1=signature"
    const elements = signature.split(',');
    let timestamp: string | null = null;
    let v1: string | null = null;

    for (const element of elements) {
      const [key, value] = element.split('=');
      if (key === 't') {
        timestamp = value;
      } else if (key === 'v1') {
        v1 = value;
      }
    }

    if (!timestamp || !v1) {
      console.error('❌ Missing timestamp or v1 in signature');
      return false;
    }

    // Vérifier que le timestamp n'est pas trop ancien (tolérance de 5 minutes)
    const currentTime = Math.floor(Date.now() / 1000);
    const webhookTime = parseInt(timestamp);
    const tolerance = 5 * 60; // 5 minutes en secondes

    if (Math.abs(currentTime - webhookTime) > tolerance) {
      console.error('❌ Webhook timestamp too old or too far in future');
      return false;
    }

    // Créer la signature attendue selon la spec Mux
    const signedPayload = `${timestamp}.${payload}`;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(signedPayload, 'utf8')
      .digest('hex');

    // Comparaison sécurisée
    return crypto.timingSafeEqual(
      Buffer.from(v1, 'hex'),
      Buffer.from(expectedSignature, 'hex')
    );
  } catch (error) {
    console.error('❌ Error verifying signature:', error);
    return false;
  }
}

async function handleAssetReady(data: any) {
  try {
    console.log('✅ ===== ASSET READY =====');
    console.log('Asset ID:', data.id);
    
    const supabase = await createClient();
    
    // Récupérer l'asset depuis Mux pour obtenir le playback ID
    const asset = await mux.video.assets.retrieve(data.id);
    const playbackId = asset.playback_ids?.[0]?.id;
    
    if (!playbackId) {
      console.error('❌ Aucun playback ID trouvé pour asset:', data.id);
      return;
    }
    
    // Créer l'URL de streaming finale
    const videoUrl = `https://stream.mux.com/${playbackId}.m3u8`;
    
    console.log('🎬 Playback ID récupéré:', playbackId);
    console.log('🔗 URL finale créée:', videoUrl);
    
    // Mettre à jour l'épisode avec l'URL de streaming finale
    const { error } = await supabase
      .from('episodes')
      .update({ 
        video_url: videoUrl,  // 🎯 OBJECTIF ATTEINT !
        mux_status: 'ready',
        updated_at: new Date().toISOString()
      })
      .eq('mux_asset_id', data.id);

    if (error) {
      console.error('❌ Error updating episode with video URL:', error);
    } else {
      console.log('✅ Episode mis à jour avec video_url:', videoUrl);
    }
  } catch (error) {
    console.error('❌ Error in handleAssetReady:', error);
  }
}

async function handleAssetError(data: any) {
  try {
    const supabase = await createClient();
    
    // Marquer l'épisode comme en erreur
    const { error } = await supabase
      .from('episodes')
      .update({ 
        mux_status: 'error',
        updated_at: new Date().toISOString()
      })
      .eq('mux_asset_id', data.id);

    if (error) {
      console.error('❌ Error updating episode error status:', error);
    } else {
      console.log('❌ Episode marked as error');
    }
  } catch (error) {
    console.error('❌ Error in handleAssetError:', error);
  }
}

async function handleUploadCompleted(data: any) {
  try {
    console.log('📤 ===== UPLOAD COMPLETED =====');
    console.log('Data reçue:', JSON.stringify(data, null, 2));
    
    const supabase = await createClient();
    
    // 🔥 CORRECTION CRITIQUE : Mapping correct des champs
    const uploadId = data.id;        // Upload ID pour retrouver l'épisode  
    const assetId = data.asset_id;   // Asset ID pour sauvegarder
    
    console.log('🔍 Upload ID (pour recherche):', uploadId);
    console.log('🔍 Asset ID (pour sauvegarde):', assetId);
    
    if (!uploadId) {
      console.error('❌ Pas d\'uploadId dans les données');
      return;
    }
    
    if (!assetId) {
      console.error('❌ Pas d\'assetId dans les données');
      return;
    }
    
    // Trouver l'épisode par upload ID et mettre à jour avec l'asset ID
    const { data: episode, error: fetchError } = await supabase
      .from('episodes')
      .select('id, title')
      .eq('mux_upload_id', uploadId)
      .single();
    
    if (fetchError) {
      console.error('❌ Erreur récupération épisode par uploadId:', fetchError);
      return;
    }
    
    if (!episode) {
      console.error('❌ Aucun épisode trouvé avec uploadId:', uploadId);
      return;
    }
    
    console.log('✅ Épisode trouvé:', episode.title);
    
    // Mettre à jour l'asset ID - le playback ID sera récupéré quand l'asset sera prêt
    const { error: updateError } = await supabase
      .from('episodes')
      .update({ 
        mux_asset_id: assetId,
        mux_status: 'processing',
        updated_at: new Date().toISOString()
      })
      .eq('id', episode.id);
    
    if (updateError) {
      console.error('❌ Erreur mise à jour assetId:', updateError);
    } else {
      console.log('✅ Asset ID sauvegardé avec succès:', assetId);
      console.log('⏳ En attente du webhook asset.ready pour récupérer le playback ID...');
    }
    
  } catch (error) {
    console.error('❌ Error in handleUploadCompleted:', error);
  }
}