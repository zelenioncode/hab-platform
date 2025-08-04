import HeroSectionSpecifiqueLigne, { HeroSectionContent } from "@/components/page/hero-section-formation-en-ligne";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getFormationData, getAllFormationsForSSG, mapFormationsEnLigneDataForSSG, getMediaUrl } from "./_data/utils";


type PageProps = {
  params: Promise<{ formation: string }>;
};

export async function generateMetadata({
  params
}: PageProps): Promise<Metadata> {
  const slug = (await params).formation;
  const pageData = await getFormationData(slug);
  let data = null;
  if (pageData.formation != null) {
    data = pageData.formation;
  } else if (pageData.formationEnLigne != null) {
    data = pageData.formationEnLigne;
  }
  if (!pageData) {
    return {
      title: "Page non trouvée - Beauty Room Dijon",
      description: "La page que vous recherchez n'existe pas.",
    };
  }

  return {
    title: data?.meta?.title || data?.title || "Habiba Med",
    description: data?.meta?.description || "Découvrez les formations en maquillage permanent proposés par Habiba Med.",
    alternates: {
      canonical: process.env.NEXT_PUBLIC_CANONICAL + "/" + slug,
    },
    openGraph: data?.meta?.image
      ? {
        type: "website",
        url: process.env.NEXT_PUBLIC_CANONICAL + "/" + slug,
        title: data?.meta?.title || data?.title || "Habiba Med",
        description: data?.meta?.description || "Découvrez les formations en maquillage permanent proposés par Habiba Med.",
        images: [{
          url: getMediaUrl(data.meta.image),
          width: 1200,
          height: 630,
          alt: data?.meta?.title || data?.title || "Habiba Med"

        }]
      }
      : undefined,
    twitter: {
      card: "summary_large_image",
      title: data?.meta?.title || data?.title || "Habiba Med",
      description: data?.meta?.description || "Découvrez les formations en maquillage permanent proposés par Habiba Med.",
      images: [
        {
          url: data?.meta?.image ? getMediaUrl(data.meta.image) : "",
          width: 1200,
          height: 630,
          alt: data?.meta?.title || data?.title || "Habiba Med"
        }
      ]
    }
  };
}

// 🚀 Génération statique de TOUTES les pages
export async function generateStaticParams() {
  try {
    const { allSlugs } = await getAllFormationsForSSG();

    console.log(`🚀 Génération de ${allSlugs.length} pages de formations`);

    return allSlugs.map((slug: string) => ({
      formation: slug,
    }));
  } catch (error) {
    console.error('❌ Erreur lors de la génération des params statiques:', error);
    return [];
  }
}

// 🎯 Page principale ultra-optimisée
export default async function FormationEnLignePage({ params }: PageProps) {
  const slug = (await params).formation;

  // 🚀 RÉUTILISER les données déjà en cache du layout
  const { formationEnLigne, variant } = await getFormationData(slug);

  if (!formationEnLigne) {
    notFound();
  }

  // 🎯 Déterminer le type et mapper les données
  const isEnLigne = formationEnLigne?.condition === "en ligne";

  let mappedData;
  if (isEnLigne && formationEnLigne) {
    mappedData = mapFormationsEnLigneDataForSSG(formationEnLigne);
  } else {
    notFound();
  }


  return (
    <>
      <FormationEnLigneContent
        mappedData={mappedData}
        variant={variant}
      />

    </>
  );
}

// 💻 Composant pour formation en ligne
function FormationEnLigneContent({
  mappedData,
  variant
}: {
  mappedData: ReturnType<typeof mapFormationsEnLigneDataForSSG>;
  variant: "microshading" | "candylips" | "rousseur" | "eyeliner";
}) {
  return (
    <>
      {/* Hero Section */}
      <HeroSectionSpecifiqueLigne
        content={mappedData.hero as HeroSectionContent}
        variant={variant}
      />
    </>
  );
}