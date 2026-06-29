import { motion } from "motion/react";
import { ArrowDown } from "lucide-react";

interface HeroSectionProps {
  onCategoryClick: (category: string) => void;
  genderMode?: "womens" | "mens";
}

export default function HeroSection({ onCategoryClick, genderMode = "womens" }: HeroSectionProps) {
  const isMens = genderMode === "mens";

  return (
    <section
      id="hero"
      className="relative min-h-screen pt-28 pb-16 flex flex-col items-center justify-center overflow-hidden transition-all duration-1000 px-6 select-none bg-transparent"
    >
      {/* Editorial Grid Lines Accent */}
      <div className={`absolute inset-x-8 sm:inset-x-16 inset-y-0 border-l border-r pointer-events-none z-0 transition-colors duration-1000 ${
        isMens ? "border-slate-800/20" : "border-[#dfb689]/10"
      }`} />
      <div className={`absolute inset-y-12 sm:inset-y-24 inset-x-0 border-t border-b pointer-events-none z-0 transition-colors duration-1000 ${
        isMens ? "border-slate-800/20" : "border-[#dfb689]/10"
      }`} />

      {/* Vertical Margins Page Indicators */}
      <div className="hidden lg:flex absolute left-8 top-1/2 -translate-y-1/2 flex-col items-center gap-16 pointer-events-none z-10 text-stone-400 font-mono text-[8px] tracking-[0.4em] uppercase vertical-lr select-none">
        <span>{isMens ? "N° 14 / ATELIER HOMME" : "N° 11 / ATELIER SYNTEX"}</span>
        <div className={`w-[1px] h-12 transition-colors duration-1000 ${isMens ? "bg-slate-800" : "bg-[#dfb689]/20"}`} />
        <span>{isMens ? "FORGE ONE // STRUCTURE" : "ISSUE ONE // THE ATMOSPHERE"}</span>
      </div>

      <div className="hidden lg:flex absolute right-8 top-1/2 -translate-y-1/2 flex-col items-center gap-16 pointer-events-none z-10 text-stone-400 font-mono text-[8px] tracking-[0.4em] uppercase vertical-lr select-none">
        <span>© 2026 COLL. CHRONICLES</span>
        <div className={`w-[1px] h-12 transition-colors duration-1000 ${isMens ? "bg-slate-800" : "bg-[#dfb689]/20"}`} />
        <span>BY ARTIST DESIGNER SIMI S.</span>
      </div>

      <div className="max-w-4xl mx-auto w-full flex flex-col items-center text-center relative z-10 space-y-8">
        {/* Subtle Brand Slogan */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex items-center gap-3"
        >
          <div className={`w-8 h-[1px] ${isMens ? "bg-slate-700" : "bg-[#dfb689]/30"}`} />
          <span className={`text-xs uppercase tracking-[0.45em] font-sans font-medium transition-colors duration-1000 ${
            isMens ? "text-[#94a3b8]" : "text-[#dfb689]"
          }`}>
            {isMens ? "Forged Atelier Homme" : "Fine Jewelry Atelier"}
          </span>
          <div className={`w-8 h-[1px] ${isMens ? "bg-slate-700" : "bg-[#dfb689]/30"}`} />
        </motion.div>

        {/* Headline Centered, elegant serif, deep black */}
        <div className="space-y-4 animate-fade-in">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
            className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-light tracking-[0.08em] leading-[1.1] uppercase transition-all duration-1000 text-white"
            id="hero-headline"
          >
            {isMens ? (
              <>
                Carve Your <br className="sm:hidden" />
                <span className="font-serif italic font-light text-transparent bg-clip-text bg-gradient-to-r from-slate-100 via-[#94a3b8] to-slate-400">
                  Resilience
                </span>
                .
              </>
            ) : (
              <>
                Wear Your <br className="sm:hidden" />
                <span className="font-serif italic font-light text-transparent bg-clip-text bg-gradient-to-r from-slate-100 via-[#dfb689] to-amber-200">
                  Glow
                </span>
                .
              </>
            )}
          </motion.h1>
          <span className="block text-[8px] font-mono tracking-[0.6em] text-stone-400 uppercase">
            {isMens ? "[ FORGED SLATE No. I — ATELIER SIMI ]" : "[ ATELIER SELECTION No. I — ATELIER SIMI ]"}
          </span>
        </div>

        {/* Narrative */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="max-w-md font-sans text-xs text-neutral-400 tracking-[0.08em] leading-relaxed"
        >
          {isMens
            ? "Architectural lines structured in titanium alloy, platinum grids, and matte obsidian. Engineered for total visual control."
            : "Bespoke high jewelry designed in 18k Rose Gold & celestial diamonds. A legacy of silent luxury curated by master designer Simi."}
        </motion.p>

        {/* Category Navigation Links (Bold Headings) */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.7 }}
          className="flex flex-wrap justify-center items-center gap-x-6 gap-y-4 mt-6 max-w-2xl px-4"
        >
          {["necklaces", "rings", "bracelets", "earrings"]
            .filter((catId) => !(isMens && catId === "earrings"))
            .map((catId, index, arr) => {
              const label = isMens && catId === "necklaces" ? "Chains" : (catId.charAt(0).toUpperCase() + catId.slice(1));
              return (
                <div key={catId} className="flex items-center">
                  <button
                    onClick={() => onCategoryClick(catId)}
                    className={`font-serif text-lg sm:text-xl font-bold uppercase tracking-widest cursor-pointer transition-all duration-300 hover:scale-110 ${
                      isMens
                        ? "text-white hover:text-emerald-400"
                        : "text-white hover:text-[#dfb689]"
                    }`}
                    id={`hero-cat-${catId}`}
                  >
                    {label}
                  </button>
                  {index < arr.length - 1 && (
                    <span className={`ml-6 text-sm font-light select-none ${
                      isMens ? "text-emerald-800/40" : "text-[#dfb689]/30"
                    }`}>
                      /
                    </span>
                  )}
                </div>
              );
            })}
        </motion.div>
      </div>

      {/* Decorative Floating Scroll Indicator */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1.5 opacity-60 text-stone-400 font-sans text-[8px] tracking-[0.4em] uppercase">
        <span className="animate-pulse">Scroll to Discover</span>
        <ArrowDown className={`w-3 h-3 animate-bounce ${isMens ? "text-slate-400" : "text-[#dfb689]"}`} />
      </div>
    </section>
  );
}
