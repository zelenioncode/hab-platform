import { cn } from "@/lib/utils";

export default function SectionWrapper({ 
  id,
  children, 
  className,
  hasTransition = false 
}: { 
  id?:string;
  children: React.ReactNode, 
  className?: string,
  hasTransition?: boolean 
}) {
  return (
    <section id={id} className={cn(
      hasTransition 
        ? "pt-8 sm:pt-10 md:pt-16 lg:pt-20 xl:pt-22 2xl:pt-24"
        : "py-8 sm:py-10 md:py-16 lg:py-20 xl:py-22 2xl:py-24",
      className
    )}>
      {children}
    </section>
  );
}