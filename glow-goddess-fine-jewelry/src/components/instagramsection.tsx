import { motion } from "motion/react";
import { Instagram, ArrowUpRight } from "lucide-react";

interface InstagramSectionProps {
  isMens: boolean;
}

export default function InstagramSection({ isMens }: InstagramSectionProps) {
  const instagramUrl = "https://www.instagram.com/glowgoddess_1111?igsh=MTRyeXh1amt5YjFmZQ==";
  const handle = "@glowgoddess_1111";

  return (
    <section 
      id="instagram-showcase" 
      className={`py-16 px-6 relative overflow-hidden border-t transition-colors duration-1000 ${
        isMens 
          ? "bg-transparent border-emerald-950/20 text-white" 
          : "bg-transparent border-blue-950/20 text-white"
      }`}
    >
      {/* Dynamic Background Accents */}
      <div className={`absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full filter blur-[120px] pointer-events-none opacity-20 transition-colors duration-1000 ${
        isMens ? "bg-emerald-800/20" : "bg-blue-900/35"
      }`} />
      
      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Spotlight Showcase Banner */}
        <div className={`p-8 sm:p-12 rounded-sm border relative overflow-hidden backdrop-blur-md transition-all duration-700 ${
          isMens 
            ? "bg-[#141d11]/80 border-emerald-900/40 hover:border-emerald-700/60" 
            : "bg-[#0c121c]/85 border-blue-900/30 hover:border-[#dfb689]/60 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
        } shadow-lg group`}>
          
          {/* Subtle golden ring element inside the banner */}
          <div className={`absolute -right-16 -bottom-16 w-64 h-64 border rounded-full pointer-events-none transition-colors duration-1000 ${
            isMens ? "border-emerald-950/20" : "border-[#dfb689]/10"
          }`} />
 
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Call to action text */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center justify-center p-1.5 rounded-full ${
                  isMens ? "bg-emerald-900/20 text-[#dfb689]" : "bg-[#dfb689]/10 text-[#dfb689]"
                }`}>
                  <Instagram className="w-4 h-4 animate-pulse" />
                </span>
                <span className="text-[10px] uppercase tracking-[0.3em] font-sans font-bold text-[#dfb689]">
                  Live Digital Atelier
                </span>
              </div>
              
              <h3 className="font-serif text-3xl sm:text-4xl font-bold tracking-wider uppercase leading-tight text-white">
                Follow <span className="text-[#dfb689]">{handle}</span>
              </h3>
              
              <p className="text-xs sm:text-sm font-sans tracking-wide leading-relaxed max-w-xl text-neutral-400">
                Experience daily high-jewelry drops, microscopic close-ups of our latest casting commissions, live behind-the-scenes forge sessions, and exclusive custom order releases directly from our head jewelry designer.
              </p>
            </div>
 
            {/* Premium Button highlight */}
            <div className="lg:col-span-5 flex justify-start lg:justify-end">
              <a
                href={instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`relative overflow-hidden inline-flex items-center justify-center gap-3 px-8 py-5 text-[11px] tracking-[0.25em] font-sans font-bold uppercase transition-all duration-500 rounded-sm shadow-xl cursor-pointer group ${
                  isMens 
                    ? "bg-white text-black hover:bg-emerald-100" 
                    : "bg-[#dfb689] text-white hover:bg-white hover:text-black"
                }`}
              >
                {/* Visual hover shine */}
                <span className="absolute inset-0 bg-white/10 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
                <Instagram className="w-4.5 h-4.5 stroke-[1.8]" />
                <span>Visit Instagram Profile</span>
                <ArrowUpRight className="w-4 h-4 opacity-70 group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
              </a>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
