import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { Sparkles, Eye, Plus, ShoppingBag } from "lucide-react";
import { Product } from "../types";

interface ProductSectionProps {
  onAddToCart: (p: Product) => void;
  onOpenProductDetail: (p: Product) => void;
  genderMode?: "womens" | "mens";
  products: Product[];
  onOpenAtelierManager?: () => void;
}

// 1. Intricate Symmetrical Symmetrical Filigree Divider SVG
export function FiligreeDivider({ genderMode = "womens" }: { genderMode?: "womens" | "mens" }) {
  const isMens = genderMode === "mens";
  const strokeColor = isMens ? "#94a3b8" : "#dfb689";
  const starCenter = isMens ? "#0b0c0f" : "#faf9f6";
  return (
    <div className="w-full max-w-lg mx-auto py-8 opacity-80" id="filigree-divider">
      <svg
        viewBox="0 0 400 30"
        className="w-full fill-none transition-colors duration-1000"
        style={{ stroke: strokeColor }}
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d="M 10 15 L 120 15" strokeWidth="0.5" strokeDasharray="3,3" />
        <path d="M 280 15 L 390 15" strokeWidth="0.5" strokeDasharray="3,3" />
        
        {/* Symmetrical Left Wing Scrolls */}
        <path d="M 120 15 C 135 15, 145 5, 150 15 C 155 25, 160 15, 170 15" strokeWidth="1" strokeLinecap="round" />
        <path d="M 135 15 C 140 10, 145 10, 148 15" strokeWidth="0.5" />
        
        {/* Central Symmetrical Emblem */}
        <g transform="translate(200, 15)">
          {/* Central Starburst Sparkle */}
          <polygon points="0,-12 3,-3 12,0 3,3 0,12 -3,3 -12,0 -3,-3" fill={strokeColor} stroke="none" />
          <circle cx="0" cy="0" r="1.5" fill={starCenter} />
          
          {/* Surrounding concentric filigree dots */}
          <circle cx="-16" cy="0" r="1" fill={strokeColor} />
          <circle cx="16" cy="0" r="1" fill={strokeColor} />
        </g>
        
        {/* Symmetrical Right Wing Scrolls */}
        <path d="M 280 15 C 265 15, 255 5, 250 15 C 245 25, 240 15, 230 15" strokeWidth="1" strokeLinecap="round" />
        <path d="M 265 15 C 260 10, 255 10, 252 15" strokeWidth="0.5" />
      </svg>
    </div>
  );
}

// 2. High-End Products Catalog
export const WOMEN_CATALOG_PRODUCTS: Product[] = [
  {
    id: "w1",
    name: "The Aura Ring",
    price: "₹1,85,000",
    description: "Symmetrical golden halo framing a central brilliant-cut stellar diamond.",
    longDescription: "The Aura Ring is a magnificent display of divine symmetry. Sculpted in warm 18k rose gold, its central brilliant-cut celestial diamond is flanked by two perfect pear-cut diamonds that capture and reflect light at every delicate turn.",
    material: "18k Rose Gold",
    carat: "1.2ct Diamond VS1",
    imageUrl: "https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&q=80&w=600",
    features: ["Ethically sourced diamonds", "Hand-finished 18k rose gold bezel", "Signature Simi stamp on internal band"],
    dimensions: "Height: 22mm, Width: 18mm, Weight: 6.2g",
    category: "rings"
  },
  {
    id: "w2",
    name: "The Cosmos Band",
    price: "₹2,40,000",
    description: "Concentric astronomical paths immortalized in high-polish platinum.",
    longDescription: "The Cosmos Band features a deep emerald-cut central diamond reminiscent of celestial bodies in perfect orbit. Built with ultra-pure platinum 950, its structural strength matches its eternal aesthetic brilliance.",
    material: "Platinum 950",
    carat: "2.0ct Emerald Cut",
    imageUrl: "https://images.unsplash.com/photo-1603561591411-07134e71a2a9?auto=format&fit=crop&q=80&w=600",
    features: ["Internally flawless clarity", "Ultra-pure Platinum 950", "Bespoke internal engraving included"],
    dimensions: "Height: 24mm, Width: 20mm, Weight: 8.5g",
    category: "rings"
  },
  {
    id: "w3",
    name: "The Solar Medallion",
    price: "₹4,10,000",
    description: "A radiant solar emblem suspended from an intricate gold link chain.",
    longDescription: "The Solar Medallion is a tribute to the warmth and power of the sun. Centered with a rich, yellow-hued cushion-cut diamond, this necklace is suspended from a delicate yet incredibly strong hand-woven chain.",
    material: "18k Yellow Gold",
    carat: "3.5ct Cushion Cut",
    imageUrl: "https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&q=80&w=600",
    features: ["Natural fancy yellow diamond", "Hand-woven gold chain", "Limited run of 10 certified pieces"],
    dimensions: "Chain: 45cm, Pendant: 15mm, Weight: 12g",
    category: "necklaces"
  },
  {
    id: "w4",
    name: "The Stellar Cuff",
    price: "₹3,20,000",
    description: "A wave of shimmering stars tracing the wrist in white gold.",
    longDescription: "The Stellar Cuff is a modern masterpiece of micro-pave craftsmanship. Over two hundred micro-brilliant diamonds are hand-set along the sleek white gold curve, creating the appearance of a solid river of light.",
    material: "18k White Gold",
    carat: "2.5ct Round Brilliant",
    imageUrl: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&q=80&w=600",
    features: ["Micro-pave setting technique", "Flexible hinge with security lock", "Laser signature profile engraving"],
    dimensions: "Diameter: 60mm, Width: 6mm, Weight: 14.5g",
    category: "bracelets"
  },
  {
    id: "w5",
    name: "The Celestial Drops",
    price: "₹1,95,000",
    description: "Elegant cascading teardrop earrings swaying with micro-brilliant gems.",
    longDescription: "The Celestial Drops capture the fluid beauty of falling starlight. Handcrafted in 18k white gold, they feature delicate interlocking loops that end in stunning teardrop-cut stellar diamonds designed to shimmer gracefully with every movement.",
    material: "18k White Gold",
    carat: "1.6ct Teardrop Cut",
    imageUrl: "https://images.unsplash.com/photo-1635767798638-3e25273a8236?auto=format&fit=crop&q=80&w=600",
    features: ["Balanced cascading weight balance", "Friction-back secure closures", "Hand-selected D-color diamonds"],
    dimensions: "Length: 35mm, Weight: 4.2g each",
    category: "earrings"
  }
];

export const MEN_CATALOG_PRODUCTS: Product[] = [
  {
    id: "m1",
    name: "The Void Ring",
    price: "₹2,10,000",
    description: "Raw structural titanium inlaid with midnight-black obsidian.",
    longDescription: "The Void Ring represents the strength of raw elements. High-grade architectural titanium is seamlessly fused with a hand-carved midnight obsidian inlay, centered with an exquisite emerald-cut black diamond.",
    material: "Titanium & Obsidian",
    carat: "1.5ct Black Diamond",
    imageUrl: "https://images.unsplash.com/photo-1598560917505-59a3ad559071?auto=format&fit=crop&q=80&w=600",
    features: ["Bespoke titanium forging", "Hand-polished black diamond", "Scratches and water resistant"],
    dimensions: "Height: 26mm, Width: 22mm, Weight: 9.0g",
    category: "rings"
  },
  {
    id: "m2",
    name: "The Eclipse Band",
    price: "₹2,90,000",
    description: "An ancient meteorite shard encased in a polished platinum chassis.",
    longDescription: "The Eclipse Band encapsulates cosmic history, using a genuine Muonionalusta meteorite shard selected for its beautiful Widmanstätten patterns, set within a heavy, masculine platinum frame.",
    material: "Platinum & Meteorite",
    carat: "1.8ct Cushion Cut",
    imageUrl: "https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?auto=format&fit=crop&q=80&w=600",
    features: ["Genuine meteorite shard", "Surgical grade platinum casing", "Serialized limited edition mark"],
    dimensions: "Height: 25mm, Width: 21mm, Weight: 11.2g",
    category: "rings"
  },
  {
    id: "m3",
    name: "The Obsidian Talisman",
    price: "₹4,50,000",
    description: "A rugged, carbon-infused shield centered with a rare rough diamond.",
    longDescription: "The Obsidian Talisman is an armor-inspired medallion crafted in dark oxidized white gold and carbon fibers. At its heart lies a large, un-cut rough black diamond that preserves its natural crystalline power.",
    material: "18k White Gold & Carbon",
    carat: "3.0ct Rough Diamond",
    imageUrl: "https://images.unsplash.com/photo-1611085583191-a3b1a3a35541?auto=format&fit=crop&q=80&w=600",
    features: ["Raw unpolished diamond", "Oxidized antique white gold finishing", "Industrial structural geometry"],
    dimensions: "Chain: 55cm, Shield: 22mm, Weight: 18g",
    category: "necklaces"
  },
  {
    id: "m4",
    name: "The Vector Link",
    price: "₹3,80,000",
    description: "Sharp, mathematical titanium links with black diamond details.",
    longDescription: "The Vector Link is a testament to mathematical precision. Every link is custom milled from titanium and connected via black-rhodium coated 18k gold pins, featuring channel-set black diamonds.",
    material: "Titanium & Black Gold",
    carat: "2.2ct Princess Cut",
    imageUrl: "https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&q=80&w=600",
    features: ["Custom milled titanium links", "Channel-set princess diamonds", "Integrated heavy deployment clasp"],
    dimensions: "Length: 20cm, Width: 8mm, Weight: 22g",
    category: "bracelets"
  },
  {
    id: "m5",
    name: "The Vector Studs",
    price: "₹1,10,000",
    description: "Geometric pyramid studs forged with dark rhodium and single princess-cut black diamonds.",
    longDescription: "The Vector Studs offer subtle, architectural elegance. Forged from aerospace-grade titanium and coated in deep black rhodium, each stud is centered with a perfect princess-cut black diamond.",
    material: "Black Rhodium & Titanium",
    carat: "0.8ct Princess Cut",
    imageUrl: "https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&q=80&w=600",
    features: ["Hypoallergenic titanium backs", "Brutalist pyramid carving", "Polished black rhodium accents"],
    dimensions: "Size: 6mm x 6mm, Weight: 0.8g each",
    category: "earrings"
  }
];

// Symmetrical, Ultra-Premium Skeleton Card Loader
function SkeletonCard({ isMens }: { isMens: boolean; key?: any }) {
  return (
    <div
      className={`relative flex flex-col justify-between p-6 border rounded-sm animate-pulse ${
        isMens
          ? "bg-[#13171c]/50 border-slate-800/40"
          : "bg-white border-[#dfb689]/10"
      }`}
    >
      {/* Skeleton Image Box */}
      <div
        className={`relative w-full aspect-square rounded flex items-center justify-center p-6 mb-6 ${
          isMens ? "bg-[#1c2127]" : "bg-[#fcfbf9]"
        }`}
      >
        <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
          isMens ? "bg-slate-800/60" : "bg-amber-100/40"
        }`}>
          <Sparkles className={`w-5 h-5 animate-spin ${isMens ? "text-slate-600" : "text-[#dfb689]/40"}`} />
        </div>
        
        {/* Absolute material badge placeholder */}
        <div className={`absolute top-4 left-4 h-4 w-16 rounded ${
          isMens ? "bg-slate-800" : "bg-stone-100"
        }`} />
      </div>

      {/* Metadata placeholders */}
      <div className="space-y-4 flex-1">
        <div className="flex items-center justify-between gap-4">
          <div className={`h-5 w-2/3 rounded ${
            isMens ? "bg-slate-800" : "bg-stone-100"
          }`} />
          <div className={`h-4 w-16 rounded ${
            isMens ? "bg-slate-800" : "bg-stone-100"
          }`} />
        </div>

        {/* Description placeholder */}
        <div className="space-y-2">
          <div className={`h-3 w-full rounded ${
            isMens ? "bg-slate-800/80" : "bg-stone-100/80"
          }`} />
          <div className={`h-3 w-4/5 rounded ${
            isMens ? "bg-slate-800/80" : "bg-stone-100/80"
          }`} />
        </div>

        {/* Bottom actions placeholder */}
        <div className={`pt-4 border-t flex items-center justify-between ${
          isMens ? "border-slate-800/60" : "border-neutral-100"
        }`}>
          <div className={`h-3 w-24 rounded ${
            isMens ? "bg-slate-800" : "bg-stone-100"
          }`} />
          <div className={`h-4 w-20 rounded ${
            isMens ? "bg-slate-800" : "bg-stone-100"
          }`} />
        </div>
      </div>
    </div>
  );
}

export default function ProductSection({
  onAddToCart,
  onOpenProductDetail,
  genderMode = "womens",
  products = [],
  onOpenAtelierManager
}: ProductSectionProps) {
  const isMens = genderMode === "mens";
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 850);
    return () => clearTimeout(timer);
  }, [genderMode]);
  
  // Filter products by gender (womens or mens collection)
  // Standard samples start with 'm' or 'w', and custom uploads prefix with 'm-' or 'w-'.
  const productsToUse = products.filter((p) => {
    const startsWithM = p.id.startsWith("m");
    return isMens ? startsWithM : !startsWithM;
  });

  // Separate products by category
  const necklaces = productsToUse.filter((p) => p.category === "necklaces");
  const rings = productsToUse.filter((p) => p.category === "rings");
  const bracelets = productsToUse.filter((p) => p.category === "bracelets");
  const earrings = productsToUse.filter((p) => p.category === "earrings");

  const categories = [
    {
      id: "necklaces",
      label: isMens ? "Atelier Chains" : "Celestial Necklaces",
      subtitle: isMens ? "Talismanic Shield Chains" : "Chains of Golden Radiance",
      description: isMens 
        ? "Heavyweight, geometric chains centered with rare, un-cut rough diamonds." 
        : "Delicate yet durable links showcasing stunning yellow cushion-cut centerpieces.",
      items: necklaces,
    },
    {
      id: "rings",
      label: isMens ? "Architectural Rings" : "Signature Rings",
      subtitle: isMens ? "Obsidian & Platinum Inlays" : "Stellar Diamonds & Rose Gold",
      description: isMens 
        ? "Forged bands mixing raw space-hardened meteorites and obsidian with platinum." 
        : "Divine symmetrical bands with halos of brilliant stellar diamonds.",
      items: rings,
    },
    {
      id: "bracelets",
      label: isMens ? "Shield Bracelets" : "Stellar Bracelets",
      subtitle: isMens ? "Mathematical Link Bands" : "Micro-Pave White Gold Rivers",
      description: isMens 
        ? "Precision milled links forged in solid titanium with channel-set princess black diamonds." 
        : "Exquisite white gold cuffs reflecting liquid light with over over two hundred micro-brilliant gems.",
      items: bracelets,
    },
    {
      id: "earrings",
      label: isMens ? "Sovereign Studs" : "Divine Earrings",
      subtitle: isMens ? "Brutalist Geometric Drops" : "Celestial Cascades",
      description: isMens 
        ? "Symmetrical, raw architectural ear embellishments forged with black diamonds." 
        : "Chandelier structures and celestial teardrops crafted to sway with sovereign light.",
      items: earrings,
    },
  ].filter(cat => !(isMens && cat.id === "earrings"));

  return (
    <div className="w-full flex flex-col">
      {categories.map((cat, catIdx) => (
        <section
          key={cat.id}
          id={cat.id}
          className={`relative py-24 z-10 px-6 sm:px-12 transition-all duration-1000 border-t bg-transparent ${
            isMens ? "border-emerald-950/20" : "border-blue-950/20"
          }`}
        >
          <div className="max-w-7xl mx-auto">
            {/* Symmetrical divider for each category section */}
            <FiligreeDivider genderMode={genderMode} />

            {/* Section Heading */}
            <div className="text-center space-y-4 max-w-xl mx-auto mt-6 mb-16">
              <span className="text-[10px] uppercase tracking-[0.4em] font-sans font-medium block transition-colors duration-1000 text-[#dfb689]">
                {cat.subtitle}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-wider uppercase transition-all duration-1000 text-white">
                {cat.label}
              </h2>
              <p className="font-sans text-xs tracking-[0.05em] leading-relaxed text-neutral-400">
                {cat.description}
              </p>
            </div>

            {/* Product Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16 justify-center">
                {Array.from({ length: 3 }).map((_, i) => (
                  <SkeletonCard key={i} isMens={isMens} />
                ))}
              </div>
            ) : cat.items.length === 0 ? (
              <div className="text-center py-16 space-y-4 border border-dashed border-stone-200/20 rounded p-8">
                <Sparkles className={`w-6 h-6 mx-auto animate-pulse ${isMens ? "text-[#94a3b8]" : "text-[#dfb689]"}`} />
                <p className="font-sans text-xs text-neutral-400 tracking-wider">
                  This segment is currently empty in the boutique.
                </p>
                {onOpenAtelierManager && (
                  <button
                    onClick={onOpenAtelierManager}
                    className={`mt-2 px-5 py-2.5 text-[10px] uppercase font-sans font-bold tracking-widest rounded-sm transition-all cursor-pointer border ${
                      isMens
                        ? "border-slate-500 bg-slate-900 text-slate-100 hover:bg-white hover:text-black"
                        : "border-[#dfb689] bg-[#dfb689]/10 text-[#dfb689] hover:bg-[#dfb689] hover:text-white"
                    }`}
                  >
                    Upload Custom {cat.id}
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16 justify-center">
                {cat.items.map((p) => {
                  return (
                    <motion.div
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      transition={{ duration: 0.8 }}
                      key={p.id}
                      className={`group relative flex flex-col justify-between p-6 border transition-all duration-500 ease-out hover:-translate-y-1.5 hover:scale-[1.02] ${
                        isMens
                          ? "bg-[#141d11]/80 backdrop-blur-md border-emerald-900/40 hover:border-emerald-700/60 hover:shadow-[0_20px_45px_rgba(0,0,0,0.5),0_0_30px_rgba(255,255,255,0.03)]"
                          : "bg-[#0c1320]/80 backdrop-blur-md border-blue-900/30 hover:border-[#dfb689]/60 hover:shadow-[0_20px_45px_rgba(0,0,0,0.5),0_0_30px_rgba(223,182,137,0.05)]"
                      }`}
                      id={`product-card-${p.id}`}
                    >
                      {/* Product Card Image Wrapper */}
                      <div
                        className={`relative w-full overflow-hidden rounded flex items-center justify-center p-6 aspect-square transition-all duration-1000 ${
                          isMens ? "bg-[#0f160d]/60" : "bg-[#070e17]/60"
                        }`}
                        id={`product-img-box-${p.id}`}
                      >
                        <img
                          src={p.imageUrl}
                          alt={p.name}
                          referrerPolicy="no-referrer"
                          className="w-full h-full object-cover rounded opacity-90 group-hover:opacity-100 group-hover:scale-102 transition-all duration-[1200ms] ease-out select-none"
                        />

                        {/* Micro-Interaction Overlay Controls */}
                        <div className="absolute inset-0 bg-[#0a0a0a]/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 flex items-center justify-center gap-3">
                          <button
                            onClick={() => onOpenProductDetail(p)}
                            className={`p-3 rounded-full transition-all shadow-md transform translate-y-3 group-hover:translate-y-0 duration-500 cursor-pointer ${
                              isMens ? "bg-[#13171c] text-white hover:bg-white hover:text-black" : "bg-[#13171c] text-white hover:bg-[#dfb689] hover:text-white border border-blue-950/20"
                            }`}
                            aria-label="Inspect Item"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => onAddToCart(p)}
                            className={`p-3 rounded-full transition-all shadow-md transform translate-y-3 group-hover:translate-y-0 duration-500 cursor-pointer delay-75 ${
                              isMens ? "bg-[#13171c] text-[#dfb689] hover:bg-[#dfb689] hover:text-white" : "bg-[#13171c] text-[#dfb689] hover:bg-[#dfb689] hover:text-white border border-blue-950/20"
                            }`}
                            aria-label="Add to Bag"
                          >
                            <Plus className="w-4 h-4" />
                          </button>
                        </div>

                        {/* Subtle product tags */}
                        <div className={`absolute top-4 left-4 backdrop-blur-sm border text-[8px] font-mono tracking-widest uppercase px-2.5 py-1 rounded ${
                          isMens
                            ? "bg-[#11141a]/90 text-slate-300 border-slate-700/50"
                            : "bg-[#070e17]/90 text-[#dfb689] border-blue-900/30"
                        }`}>
                          {p.material}
                        </div>


                      </div>

                      {/* Product Metadata details */}
                      <div className="space-y-4 flex-1 mt-6">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className={`font-serif text-xl font-medium transition-colors duration-300 ${
                            isMens
                              ? "text-white group-hover:text-emerald-400"
                              : "text-white group-hover:text-[#dfb689]"
                          }`}>
                            {p.name}
                          </h3>
                          <span className="font-mono text-sm font-semibold transition-colors duration-1000 text-slate-300">
                            {p.price}
                          </span>
                        </div>

                        <p className="font-sans text-xs tracking-wide leading-relaxed text-neutral-400">
                          {p.description}
                        </p>

                        <div className={`pt-4 border-t flex items-center justify-between text-[9px] tracking-widest uppercase font-sans font-medium ${
                          isMens ? "border-emerald-950/40" : "border-blue-950/30"
                        }`}>
                          <button
                            onClick={() => onOpenProductDetail(p)}
                            className="transition-colors cursor-pointer text-neutral-400 hover:text-white"
                          >
                            View Atelier Specs
                          </button>
                          <button
                            onClick={() => onAddToCart(p)}
                            className="flex items-center gap-1.5 cursor-pointer font-bold transition-colors text-[#dfb689] hover:text-white"
                          >
                            <ShoppingBag className="w-3.5 h-3.5" />
                            Add to Card
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
