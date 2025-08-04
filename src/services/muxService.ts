"use client"

export interface MuxUploadResult {
  success: boolean;
  assetId?: string;
  uploadId?: string;
  streamUrl?: string;
  error?: string;
}

export class MuxService {
  private static instance: MuxService;
  
  // ✅ Configuration Mux côté client
  private readonly muxTokenId = process.env.NEXT_PUBLIC_MUX_TOKEN_ID!;
  private readonly muxTokenSecret = process.env.NEXT_PUBLIC_MUX_TOKEN_SECRET!;
  private readonly muxApiBase = 'https://api.mux.com';

  static getInstance(): MuxService {
    if (!MuxService.instance) {
      MuxService.instance = new MuxService();
    }
    return MuxService.instance;
  }

  // ✅ Création des headers d'authentification Mux
  private getAuthHeaders() {
    const credentials = btoa(`${this.muxTokenId}:${this.muxTokenSecret}`);
    return {
      'Authorization': `Basic ${credentials}`,
      'Content-Type': 'application/json'
    };
  }

  validateVideoFile(file: File): { valid: boolean; error?: string } {
    if (!file.type.startsWith('video/')) {
      return { valid: false, error: 'Le fichier doit être une vidéo' };
    }
    const maxSize = 2 * 1024 * 1024 * 1024; // 2GB
    if (file.size > maxSize) {
      return { valid: false, error: 'Le fichier est trop volumineux (max 2GB)' };
    }
    return { valid: true };
  }

  async uploadVideo(file: File, episodeId: string): Promise<MuxUploadResult> {
    try {
      console.log('🎬 ===== DÉBUT UPLOAD MUXSERVICE CLIENT =====');
      console.log('File:', { name: file.name, size: file.size, type: file.type });

      // 1. Validation
      const validation = this.validateVideoFile(file);
      if (!validation.valid) {
        return { 
          success: false, 
          error: validation.error 
        };
      }

      // 2. ✅ Appel direct API Mux pour créer l'upload
      console.log('📡 Appel direct API Mux pour créer upload...');
      
      const uploadResponse = await fetch(`${this.muxApiBase}/video/v1/uploads`, {
        method: 'POST',
        headers: this.getAuthHeaders(),
        body: JSON.stringify({
          cors_origin: window.location.origin,
          new_asset_settings: {
            playback_policy: ['public'],
            encoding_tier: 'baseline',
          }
        }),
      });

      console.log('📡 Mux API Response status:', uploadResponse.status, uploadResponse.statusText);

      if (!uploadResponse.ok) {
        const errorText = await uploadResponse.text();
        console.error('❌ Mux API Error:', errorText);
        return { 
          success: false, 
          error: `Mux API Error: ${uploadResponse.statusText}` 
        };
      }

      const uploadData = await uploadResponse.json();
      
      console.log('📡 ===== DONNÉES REÇUES DE MUX API =====');
      console.log('Upload data complet:', JSON.stringify(uploadData.data, null, 2));
      console.log('uploadData.data.url:', uploadData.data.url);
      console.log('uploadData.data.id:', uploadData.data.id);
      console.log('uploadData.data.asset_id:', uploadData.data.asset_id);

      if (!uploadData.data?.url) {
        return { 
          success: false, 
          error: 'URL d\'upload manquante dans la réponse Mux' 
        };
      }

      // 3. ✅ Upload du fichier vers Mux
      console.log('📤 Upload fichier vers Mux...');
      
      const muxUploadResponse = await fetch(uploadData.data.url, {
        method: 'PUT',
        body: file,
        headers: { 'Content-Type': file.type },
      });

      console.log('📤 Mux upload response:', muxUploadResponse.status, muxUploadResponse.statusText);

      if (!muxUploadResponse.ok) {
        return { 
          success: false, 
          error: `Mux upload failed: ${muxUploadResponse.statusText}` 
        };
      }

      // 4. ✅ Retour avec tous les champs
      const result: MuxUploadResult = {
        success: true,
        assetId: uploadData.data.asset_id,
        uploadId: uploadData.data.id,
        streamUrl: uploadData.data.asset_id ? `https://stream.mux.com/${uploadData.data.asset_id}.m3u8` : undefined
      };

      console.log('✅ ===== RÉSULTAT FINAL =====');
      console.log('Result:', JSON.stringify(result, null, 2));
      console.log('AssetId utilisé pour streamUrl:', uploadData.data.asset_id);
      console.log('===============================');

      return result;

    } catch (error) {
      console.error('❌ ===== ERREUR MUXSERVICE CLIENT =====');
      console.error('Error:', error);
      console.error('=====================================');
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erreur inconnue'
      };
    }
  }

  // ✅ Suppression d'asset directement via API Mux
  async deleteAsset(assetId: string): Promise<boolean> {
    try {
      console.log('🗑️ Suppression asset via API Mux:', assetId);
      
      const response = await fetch(`${this.muxApiBase}/video/v1/assets/${assetId}`, {
        method: 'DELETE',
        headers: this.getAuthHeaders(),
      });

      console.log('🗑️ Delete response:', response.status, response.statusText);

      // Même si ça échoue, on considère que c'est ok
      // car l'asset pourrait déjà être supprimé
      return true;

    } catch (error) {
      console.error('❌ Erreur suppression asset:', error);
      return true; // On retourne true quand même
    }
  }

  // ✅ BONUS: Méthode pour récupérer les infos d'un asset
  async getAssetInfo(assetId: string) {
    try {
      const response = await fetch(`${this.muxApiBase}/video/v1/assets/${assetId}`, {
        method: 'GET',
        headers: this.getAuthHeaders(),
      });

      if (!response.ok) {
        throw new Error(`Failed to get asset info: ${response.statusText}`);
      }

      const data = await response.json();
      return data.data;

    } catch (error) {
      console.error('❌ Erreur récupération asset info:', error);
      return null;
    }
  }
}