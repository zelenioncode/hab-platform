import React from "react";

/**
 * @Libs
 */

/**
 * @Icons
 */

import {
    SocialsProof,
    SocialsProofProps,
} from "@/components/page/primitives/socials-proof";
import { cva } from "class-variance-authority";
import HeroSectionVideo from "./tech/hero-section-video";
import SectionWrapper from "./tech/section-vrapper";
import { Button } from "../ui/Button";
import { Play } from "lucide-react";
import { cn } from "@/lib/utils";
import { ButtonLink } from "../ui/Link";

/**
 * @Types
 */
// Simplified variant types to only include what's actually used

const titleHighlightVariants = cva("italic font-sfpro font-medium", {
    variants: {
        variant: {
            main: "text-[#713DFF] shadow-text-main",
            microshading: "text-[#C96127] shadow-text-microshading",
            candylips: "text-[#D157CB] shadow-text-candylips",
            rousseur: "text-[#DA992F] shadow-text-rousseur",
            browlift: " text-[#753D29] shadow-text-browlift",
            eyeliner: "text-[#5B81B5] shadow-text-eyeliner",
            rehaussement: "text-[#CF7D51] shadow-text-rehaussement",
        },
    },
    defaultVariants: {
        variant: "main",
    },
});

interface HeroSectionProps {
    variant: "microshading" | "candylips" | "rousseur" | "eyeliner";
    content: HeroSectionContent;
    condition?: "en ligne" | "en présentiel";
}

// Simplified HeroContent interface to match actual usage
export interface HeroSectionContent {
    title: {
        main: string;
        highlight: string;
    };
    description: string;
    buttons: {
        primary: { label: string; href?: string };
    };
    socialProof?: SocialsProofProps;
    video: {
        src: string;
        alt: string;
        previewUrl: string;
        text: string;
        subtext: string;
        playbackId?: string;
    };
    liste: {
        title: string;
        description: string;
    }[];
}

export default async function HeroSectionSpecifiqueLigne({
    content,
    variant,
    condition,
}: HeroSectionProps) {
    return (
        <SectionWrapper
            id="hero-section"
            className="h-[85vh]  sm:h-[calc(100vh-80px)] min-h-[600px] hero-section px-3 sm:px-4 xl:px-0 pt-8 sm:pt-4 md:pt-4 lg:pt-4 xl:pt-0 2xl:pt-0"
        >
            <div className="max-w-7xl mx-auto w-full relative  flex items-end lg:items-start justify-center lg:justify-start h-full">
                {/* Desktop Layout */}
                <div className="hidden lg:grid grid-cols-12 gap-4 items-start justify-start px-2 lg:px-0">
                    <div className="col-span-7 flex flex-col items-start justify-start text-start z-10 mt-[calc(8dvh)]">
                        {/* Social proof avec espacement progressif */}
                        <div
                            className="flex justify-center lg:justify-start items-center w-full 
      mb-5 sm:mb-6 md:mb-8 lg:mb-10"
                        >
                            {content.socialProof && (
                                <SocialsProof
                                    {...content.socialProof}
                                    dark
                                    className="text-xs sm:text-sm md:text-sm lg:text-base"
                                />
                            )}
                        </div>

                        {/* Title with responsive typography - optimisé avec des tailles plus harmonieuses */}
                        <h1
                            className="font-sfpro text-[32px] leading-[1.2]
      sm:text-[38px] sm:leading-[1.15]
      md:text-[48px] md:leading-[1.15]
      lg:text-[48px] lg:leading-[1.15]    xl:text-[54px] xl:leading-[1.15]
      2xl:text-[56px] 2xl:leading-[1.10] mb-3 sm:mb-4 md:mb-5 lg:mb-6 max-w-xl lg:max-w-[650px]"
                        >
                            <span className="font-sfpro font-normal text-shadow-white-xl text-white">
                                {content.title.main}{" "}
                                <br
                                    className={`${variant === "eyeliner"
                                            ? "block"
                                            : condition === "en présentiel"
                                                ? "hidden"
                                                : "hidden lg:block"
                                        }`}
                                />
                            </span>
                            <span className={titleHighlightVariants({ variant })}>
                                {content.title.highlight}
                            </span>
                            <span className="font-sfpro font-normal text-shadow-white-xl text-white">
                                {" "}
                                <br /> en ligne
                            </span>
                        </h1>

                        {/* Description avec espacement progressif et largeurs max optimisées */}
                        <div
                            className="flex flex-col gap-y-2 sm:gap-y-2.5 md:gap-y-3 
      justify-center lg:items-start items-center lg:justify-start 
      mb-4 sm:mb-5 md:mb-6 lg:mb-7"
                        >
                            <div
                                className="text-white/80 font-inter 
        text-sm leading-[1.6] 
        sm:text-[15px] sm:leading-[1.65] 
        md:text-base md:leading-[1.7]
        font-normal 
        max-w-md md:max-w-lg lg:max-w-lg 
        mx-auto lg:mx-0"
                            >
                                <span className="text-white ">
                                    {" "}
                                    <p>{content.description}</p>
                                </span>

                                <ul className="flex items-start justify-start text-white mt-4 text-sm">
                                    <li className="flex flex-row gap-x-1 items-start justify-start text-white pr-3 border-r-2 border-white ">
                                        {" "}
                                        3h de contenu{" "}
                                    </li>
                                    <li className="flex flex-row gap-x-1 items-start justify-start text-white px-3 border-r-2 border-white ">
                                        {" "}
                                        Accès à vie{" "}
                                    </li>
                                    <li className="flex flex-row gap-x-1 items-start justify-start text-white pl-3">
                                        {" "}
                                        Support WhatsApp inclus{" "}
                                    </li>
                                </ul>
                            </div>
                        </div>

                        {/* Buttons Desktop */}
                        <div className="flex items-center gap-3 mt-3.5 sm:mt-4 md:mt-5 lg:mt-7 xl:mt-8">
                            <ButtonLink href={content.buttons.primary.href || ""}
                                variant="secondary"
                                size="lg"
                                iconPosition="right"
                                className={cn(
                                    "w-auto flex items-center justify-center flex-shrink-0 bg-white"
                                )}
                                icon={<Play className="w-6 h-6  mr-2 flex-shrink-0" fill="black" />}
                            >
                                {content.buttons.primary.label}
                            </ButtonLink>
                        </div>
                    </div>
                </div>

                {/* Mobile & Tablet Layout */}
                <div className="lg:hidden flex flex-col items-center justify-end text-center px-5 sm:px-6  relative z-10">
                    {/* Title Mobile */}
                    <h1
                        className="font-sfpro 
            text-[32px] leading-[1.15]
            sm:text-[40px] sm:leading-[1.1]
            md:text-[46px] md:leading-[1.1]
            mb-6 sm:mb-7 md:mb-8
           "
                    >
                        <span className="font-sfpro font-normal text-shadow-white-xl text-white">
                            {content.title.main}{" "}
                        </span>
                        <span className={titleHighlightVariants({ variant })}>
                            {content.title.highlight}
                        </span>
                    </h1>

                    {/* Description Mobile */}
                    <div className="mb-8 sm:mb-9 md:mb-12 lg:mb-10">
                        <div
                            className="text-white/90 font-inter 
              text-[15px] leading-[1.65] 
              sm:text-[16px] sm:leading-[1.7] 
              md:text-[17px] md:leading-[1.75]
              font-normal 
              max-w-sù sm:max-w-sm md:max-w-lg 
              mx-auto"
                        >
                            <span className="text-white font-sfpro">
                                {" "}
                                <p>{content.description}</p>
                            </span>
                            <ul className="flex  flex-col md:flex-row lg:flex-col gap-1 md:gap-x-4 lg:gap-y-1 items-center lg:items-start justify-center lg:justify-start text-white font-sfpro lg:space-y-1 mt-4">
                                {content.liste.map((item, index) => (
                                    <li
                                        key={index}
                                        className="flex flex-shrink-0 gap-1 items-center justify-center lg:justify-start text-white font-sfpro"
                                    >
                                        <span className="font-sfpro font-semibold text-shadow-white-xl text-white">
                                            {item.title}
                                        </span>{" "}
                                        {item.description}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Buttons Mobile */}
                    <div className="flex flex-row justify-center  mb-2 md:mb-3  sm:flex-row items-center gap-2 sm:gap-4 w-full max-w-sm sm:max-w-none">
                        <Button
                            variant="secondary"
                            size="md"
                            className={cn(
                                "w-auto flex items-center justify-center flex-shrink-0"
                            )}
                            icon={<Play className="w-4 h-4 flex-shrink-0" fill="black" />}
                        >
                            {content.buttons.primary.label}
                        </Button>
                    </div>
                    {/* Social proof Mobile */}
                    {content.socialProof && (
                        <div className="flex justify-center items-center mb-6 sm:mb-7 md:mb-8">
                            <SocialsProof
                                {...content.socialProof}
                                dark
                                className="text-xs sm:text-sm"
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Vidéo Desktop - absolute à droite */}
            <div className="hidden lg:block absolute right-0 top-0 bottom-0 w-3/5 z-0 h-[820px]">
                <div className="absolute w-[80%] h-full left-0 top-0 bg-gradient-to-r from-[#0C0C0C] via-[#0C0C0C] via-[20%] to-transparent z-10" />
                <div className="absolute h-[20%] inset-x-0 bottom-0 bg-gradient-to-t from-[#0C0C0C] to-transparent z-10" />
                <div className="absolute h-[10%] inset-x-0 top-0 bg-gradient-to-t from-transparent to-[#0C0C0C] z-10" />

                <div
                    className="hidden sm:block absolute w-80 h-80 left-0 bottom-0 z-10"
                    style={{
                        background:
                            "radial-gradient(circle at bottom left, rgba(12, 12, 12, 0.8) 0%, rgba(12, 12, 12, 0.4) 40%, transparent 70%)",
                    }}
                />
                <div
                    className="hidden sm:block  absolute w-80 h-80 left-0 top-0 z-10"
                    style={{
                        background:
                            "radial-gradient(circle at top left, rgba(12, 12, 12, 0.8) 0%, rgba(12, 12, 12, 0.4) 40%, transparent 70%)",
                    }}
                />

                <HeroSectionVideo
                    previewUrl={content.video.previewUrl}
                    videoSrc={content.video.src}
                    alt={content.video.alt}
                    className="w-full h-full"
                />
            </div>

            {/* Vidéo Mobile & Tablet - en background avec overlay */}
            <div className="lg:hidden absolute inset-x-0 z-0 top-0 h-[50dvh]">
                <div className="absolute inset-0 bg-black/60 z-10" />
                <div className="absolute inset-x-0 bottom-[-1px] h-[40%] bg-gradient-to-t from-[#0C0C0C] via-[#0C0C0C]/80 to-transparent z-10" />
                <div className={`absolute inset-0 transition-opacity duration-1000`}>
                    <HeroSectionVideo
                        previewUrl={content.video.previewUrl}
                        videoSrc={content.video.src}
                        alt={content.video.alt}
                        className="w-full h-full"
                    />
                </div>
            </div>
        </SectionWrapper>
    );
}
