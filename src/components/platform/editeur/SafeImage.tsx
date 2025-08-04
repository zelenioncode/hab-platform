import Image from "next/image";
import { useState } from "react";

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
}

export default function SafeImage({ 
  src, 
  alt, 
  className = "", 
  fill = false,
  width,
  height 
}: SafeImageProps) {
  const [imageSrc, setImageSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  // URL de fallback quand l'image ne charge pas
  const fallbackUrl = "https://picsum.photos/1920/1080?random=3";

  const handleError = () => {
    if (!hasError && imageSrc !== fallbackUrl) {
      console.warn(`❌ Erreur chargement image: ${src}`);
      setImageSrc(fallbackUrl);
      setHasError(true);
    }
  };

  const handleLoad = () => {
    if (imageSrc !== fallbackUrl) {
      console.log(`✅ Image chargée: ${src}`);
    }
  };

  // Props communes pour Next.js Image
  const imageProps = {
    src: imageSrc,
    alt,
    className,
    onError: handleError,
    onLoad: handleLoad,
  };

  if (fill) {
    return (
      <Image
        {...imageProps}
        fill
      />
    );
  }

  return (
    <Image
      {...imageProps}
      width={width || 300}
      height={height || 200}  
    />
  );
}

// Version HTML img pour les cas où Next.js Image n'est pas approprié
export function SafeHTMLImage({ 
  src, 
  alt, 
  className = "" 
}: { 
  src: string; 
  alt: string; 
  className?: string; 
}) {
  const [imageSrc, setImageSrc] = useState(src);
  const [hasError, setHasError] = useState(false);

  const fallbackUrl = "https://picsum.photos/1920/1080?random=3";

  const handleError = () => {
    if (!hasError && imageSrc !== fallbackUrl) {
      console.warn(`❌ Erreur chargement image: ${src}`);
      setImageSrc(fallbackUrl);
      setHasError(true);
    }
  };

  const handleLoad = () => {
    if (imageSrc !== fallbackUrl) {
      console.log(`✅ Image chargée: ${src}`);
    }
  };

  return (
    <Image
      src={imageSrc}
      alt={alt}
      className={className}
      onError={handleError}
      onLoad={handleLoad}
    />
  );
} 