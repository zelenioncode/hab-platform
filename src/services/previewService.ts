interface MuxPreviewOptions {
  width?: number;
  height?: number;
  fitMode?: 'preserve' | 'stretch' | 'crop';
  flipH?: boolean;
  flipV?: boolean;
}

class MuxPreview {
  private playbackId: string;
  private baseOptions: MuxPreviewOptions;

  constructor(playbackId: string, options: MuxPreviewOptions = {}) {
    this.playbackId = playbackId;
    this.baseOptions = {
      width: 214,
      height: 121,
      fitMode: 'preserve',
      ...options
    };
  }

  /**
   * Génère l'URL de thumbnail pour un temps donné
   */
  getThumbnailUrl(timeInSeconds: number, options?: MuxPreviewOptions): string {
    const finalOptions = { ...this.baseOptions, ...options };
    
    const params = new URLSearchParams({
      time: timeInSeconds.toString(),
      ...(finalOptions.width && { width: finalOptions.width.toString() }),
      ...(finalOptions.height && { height: finalOptions.height.toString() }),
      ...(finalOptions.fitMode && { fit_mode: finalOptions.fitMode }),
      ...(finalOptions.flipH && { flip_h: 'true' }),
      ...(finalOptions.flipV && { flip_v: 'true' })
    });

    return `https://image.mux.com/${this.playbackId}/thumbnail.png?${params.toString()}`;
  }

  /**
   * Génère l'URL du storyboard VTT
   */
  getStoryboardUrl(options?: MuxPreviewOptions): string {
    const finalOptions = { ...this.baseOptions, ...options };
    
    const params = new URLSearchParams({
      ...(finalOptions.width && { width: finalOptions.width.toString() }),
      ...(finalOptions.height && { height: finalOptions.height.toString() }),
      ...(finalOptions.fitMode && { fit_mode: finalOptions.fitMode })
    });

    console.log('getStoryboardUrl', `https://image.mux.com/${this.playbackId}/storyboard.vtt`);

    return `https://image.mux.com/${this.playbackId}/storyboard.vtt`;
  }

  /**
   * Génère un fichier VTT pour les métadonnées de thumbnails
   */
  generateThumbnailVTT(duration: number, intervalSeconds: number = 10): string {
    let vtt = 'WEBVTT\n\n';
    
    for (let time = 0; time < duration; time += intervalSeconds) {
      const endTime = Math.min(time + intervalSeconds, duration);
      const thumbnailUrl = this.getThumbnailUrl(time);
      
      vtt += `${this.formatTime(time)} --> ${this.formatTime(endTime)}\n`;
      vtt += `${thumbnailUrl}\n\n`;
    }
    
    return vtt;
  }

  private formatTime(seconds: number): string {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);
    const ms = Math.floor((seconds % 1) * 1000);
    
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(3, '0')}`;
  }
}

export default MuxPreview;