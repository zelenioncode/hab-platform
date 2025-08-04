import { cn } from "@/lib/utils";
import Link from "next/link"

export default function Logo({size = "base"}: {size?: "base" | "xl" | "lg"}) {
    const textSize = size === "xl" 
        ? "text-lg sm:text-lg md:text-xl lg:text-2xl" 
        : size === "lg" 
            ? "text-sm sm:text-base md:text-base"
            : "text-sm sm:text-sm md:text-xs";
    
    
    return (
        <Link href="/" className="flex flex-col gap-0 text-white">
            <p className={cn(textSize, "font-kronaone uppercase font-semibold text-shadow-white-xl ")}>
                HABIBA MED
            </p>

        </Link>
    )
}

export function LogoModal() {
    return (
        <div className="flex flex-col gap-0 text-black">
            <p className="text-[10px] sm:text-sm md:text-sm font-kronaone uppercase font-semibold text-shadow-white-xl ">HABIBA MED</p>
        </div>
    )
}