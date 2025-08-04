import Image from "next/image";

interface AvatarProps {
    imageUrl?: string;
    firstName: string;
    lastName: string;
    email: string;
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

export default function Avatar({ 
    imageUrl = "/assets/others/josephine.webp", // Image par défaut du projet
    firstName, 
    lastName, 
    email,
    size = 'md',
    className = "" 
}: AvatarProps) {
    // Tailles des avatars
    const sizeClasses = {
        sm: {
            container: "flex items-center gap-3",
            image: "w-10 h-10",
            text: "text-sm"
        },
        md: {
            container: "flex items-center gap-4",
            image: "w-12 h-12",
            text: "text-base"
        },
        lg: {
            container: "flex items-center gap-5",
            image: "w-16 h-16",
            text: "text-lg"
        }
    };

    const currentSize = sizeClasses[size];

    return (
        <div className={`${currentSize.container} ${className}`}>
            {/* Image de l'avatar */}
            <div className={`${currentSize.image} rounded-full overflow-hidden  shadow-lg cursor-pointer`}>
                <Image
                    src={imageUrl} 
                    alt={`Avatar de ${firstName} ${lastName}`}
                    className="w-full h-full object-cover rounded-full object-center"
                    onError={(e) => {
                        // Fallback vers une image par défaut si l'image ne charge pas
                        const target = e.target as HTMLImageElement;
                        target.src = "/assets/others/Frame-1203.png";
                    }}
                    width={100}
                    height={100}
                />
            </div>
            
            {/* Informations du nom */}
            <div className="flex flex-col gap-y-0.5">
                <span className={`text-base leading-none font-sfpro font-semibold text-white text-shadow-white-base `}>
                    {firstName}   {lastName}
                </span>
                <span className={`text-sm leading-none font-sfpro font-medium text-white/80 text-shadow-white-small`}>
                    {email}
                </span>
            </div>
        </div>
    );
}