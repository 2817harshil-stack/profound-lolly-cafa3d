import { useState, FormEvent, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Check, ShoppingBag, Sparkles, MessageCircle, Ruler, ChevronLeft, ChevronRight } from "lucide-react";
import { Product } from "../types";

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToCart: (p: Product) => void;
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [engravingText, setEngravingText] = useState("");
  const [addedEngraving, setAddedEngraving] = useState(false);
  const [activeImgIndex, setActiveImgIndex] = useState(0);

  // Reset active image index when product changes
  useEffect(() => {
    setActiveImgIndex(0);
  }, [product?.id]);

  if (!product) return null;

  const isMens = product.id.startsWith("m");

  const handleApplyEngraving = (e: FormEvent) => {
    e.preventDefault();
    if (engravingText.trim()) {
      setAddedEngraving(true);
      setTimeout(() => setAddedEngraving(false), 3000);
    }
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop glassmorphic dark */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0a0a0a] backdrop-blur-sm cursor-pointer"
        />

        {/* Modal Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className={`relative border max-w-4xl w-full rounded-sm shadow-2xl overflow-hidden flex flex-col md:flex-row max-h-[92vh] z-10 transition-colors duration-700 ${
            isMens
              ? "bg-[#0b0c0f] border-slate-800 text-slate-100"
              : "bg-[#0c121c] border-blue-900/30 text-white"
          }`}
          id="product-detail-panel"
        >
          {/* Close trigger */}
          <button
            onClick={onClose}
            className={`absolute top-4 right-4 p-2 rounded-full shadow-md z-20 cursor-pointer transition-colors ${
              isMens
                ? "bg-slate-900/95 text-slate-300 hover:bg-white hover:text-black border border-slate-800"
                : "bg-[#111827]/80 hover:bg-[#dfb689] text-white"
            }`}
            aria-label="Close details"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Left Media Column with Uniform Warm Backdrop */}
          <div className={`w-full md:w-1/2 relative p-8 flex flex-col items-center justify-center transition-colors duration-700 ${
            isMens ? "bg-[#13171c]" : "bg-[#070e17]/60"
          }`}>
            {(() => {
              const images = product.imageUrls && product.imageUrls.length > 0
                ? product.imageUrls
                : [product.imageUrl];
              const displayIndex = activeImgIndex >= images.length ? 0 : activeImgIndex;
              return (
                <div className="w-full flex flex-col items-center">
                  <div className="relative w-full aspect-square flex items-center justify-center">
                    <motion.img
                      key={displayIndex}
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.3 }}
                      src={images[displayIndex]}
                      alt={`${product.name} - view ${displayIndex + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded shadow-md select-none"
                    />
                    {images.length > 1 && (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveImgIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
                          }}
                          className={`absolute left-2 p-1.5 rounded-full shadow-md backdrop-blur-md cursor-pointer transition-colors ${
                            isMens
                              ? "bg-slate-900/90 text-white hover:bg-white hover:text-black border border-slate-800"
                              : "bg-[#0f1622]/90 text-white hover:bg-[#dfb689] hover:text-white border border-blue-900/30"
                          }`}
                          title="Previous view"
                        >
                          <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setActiveImgIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
                          }}
                          className={`absolute right-2 p-1.5 rounded-full shadow-md backdrop-blur-md cursor-pointer transition-colors ${
                            isMens
                              ? "bg-slate-900/90 text-white hover:bg-white hover:text-black border border-slate-800"
                              : "bg-[#0f1622]/90 text-white hover:bg-[#dfb689] hover:text-white border border-blue-900/30"
                          }`}
                          title="Next view"
                        >
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>

                  {/* Thumbnail gallery */}
                  {images.length > 1 && (
                    <div className="flex gap-2 mt-4 justify-center flex-wrap max-w-full z-10">
                      {images.map((img, index) => (
                        <button
                          key={index}
                          onClick={() => setActiveImgIndex(index)}
                          className={`w-10 h-10 rounded border transition-all overflow-hidden cursor-pointer ${
                            displayIndex === index
                              ? isMens
                                ? "border-white ring-1 ring-white/30"
                                : "border-[#dfb689] ring-1 ring-[#dfb689]/30"
                              : isMens
                                ? "border-slate-800 hover:border-slate-600 opacity-60 hover:opacity-100"
                                : "border-blue-950 hover:border-[#dfb689] opacity-60 hover:opacity-100"
                          }`}
                        >
                          <img
                            src={img}
                            alt="Thumbnail view"
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
            {/* Soft inner glow ring behind the image */}
            <div className={`absolute inset-16 rounded-full border pointer-events-none -z-10 animate-pulse ${
              isMens ? "border-slate-800/10" : "border-blue-950/20"
            }`} />
          </div>

          {/* Right Spec Sheets Column */}
          <div className="flex-1 p-6 md:p-8 overflow-y-auto space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              {/* Product Header details */}
              <div>
                <div className={`flex items-center gap-2 text-[8px] tracking-[0.3em] font-sans uppercase font-bold transition-colors ${
                  isMens ? "text-[#94a3b8]" : "text-[#dfb689]"
                }`}>
                  <Sparkles className="w-3.5 h-3.5" />
                  {isMens ? "Atelier Sovereigns" : "Atelier Archive"}
                </div>
                <h3 className="font-serif text-2xl sm:text-3xl font-bold mt-1 transition-colors text-white">
                  {product.name}
                </h3>
                <p className="font-mono text-lg font-bold mt-2 transition-colors text-slate-300">
                  {product.price}
                </p>
              </div>

              {/* Extended narrative details */}
              <p className="font-sans text-xs leading-relaxed tracking-wide transition-colors text-stone-400">
                {product.longDescription}
              </p>

              {/* Sizing & Dimensions */}
              <div className={`p-3 rounded border space-y-1.5 transition-colors ${
                isMens ? "bg-[#141920] border-slate-800" : "bg-[#0b1019] border-blue-950/40"
              }`}>
                <span className="flex items-center gap-1.5 text-[9px] uppercase tracking-wider font-sans font-bold text-slate-400">
                  <Ruler className={`w-3.5 h-3.5 ${isMens ? "text-[#94a3b8]" : "text-[#dfb689]"}`} /> Dimensions & Weight
                </span>
                <p className="text-xs font-sans leading-relaxed pl-5 text-stone-300">
                  {product.dimensions}
                </p>
              </div>

              {/* Technical Specifications Sheets */}
              <div className="space-y-3">
                <h4 className="text-[10px] uppercase tracking-widest font-sans font-bold text-white">
                  Technical Specifications
                </h4>
                <div className="grid grid-cols-2 gap-3 text-xs font-sans">
                  <div className={`p-2.5 rounded border transition-colors ${
                    isMens ? "bg-[#141920] border-slate-800/80" : "bg-[#0b1019] border-blue-950/40"
                  }`}>
                    <span className="block text-[8px] text-neutral-400 uppercase tracking-widest">Precious Metal</span>
                    <span className="font-medium block mt-0.5 text-white">{product.material}</span>
                  </div>
                  <div className={`p-2.5 rounded border transition-colors ${
                    isMens ? "bg-[#141920] border-slate-800/80" : "bg-[#0b1019] border-blue-950/40"
                  }`}>
                    <span className="block text-[8px] text-neutral-400 uppercase tracking-widest">Gemstone Grading</span>
                    <span className="font-medium block mt-0.5 text-white">{product.carat}</span>
                  </div>
                </div>
              </div>

              {/* Premium Feature bullet points */}
              <div className="space-y-2">
                <h4 className="text-[10px] uppercase tracking-widest font-sans font-bold text-white">
                  {isMens ? "The Imperial Handcraft Guild" : "The Divine Handcraft Guild"}
                </h4>
                <ul className="text-xs font-sans space-y-1.5">
                  {product.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check className={`w-4 h-4 mt-0.5 flex-shrink-0 transition-colors ${
                        isMens ? "text-[#94a3b8]" : "text-[#dfb689]"
                      }`} />
                      <span className="text-stone-300">{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Interactive custom engraving request */}
              <div className={`border-t pt-5 space-y-3 ${
                isMens ? "border-slate-800" : "border-blue-950/20"
              }`}>
                <h4 className="text-[10px] uppercase tracking-widest font-sans font-bold flex items-center gap-1.5 text-white">
                  <MessageCircle className={`w-3.5 h-3.5 ${isMens ? "text-[#94a3b8]" : "text-[#dfb689]"}`} /> Bespoke Inside Engraving
                </h4>
                <form onSubmit={handleApplyEngraving} className="flex gap-2">
                  <input
                    type="text"
                    value={engravingText}
                    onChange={(e) => setEngravingText(e.target.value.slice(0, 18))}
                    placeholder={isMens ? "E.g. VALOR 11:11 (Max 18 chars)" : "E.g. GLOW 11:11 (Max 18 chars)"}
                    className={`flex-1 focus:outline-none p-2.5 text-xs rounded font-sans transition-all duration-300 ${
                      isMens
                        ? "bg-[#141920] border border-slate-800 focus:border-slate-500 text-slate-100"
                        : "bg-[#0c1320] border border-blue-950 focus:border-[#dfb689] text-white"
                    }`}
                    id="engraving-input"
                  />
                  <button
                    type="submit"
                    className={`px-4 text-[10px] tracking-wider uppercase font-sans font-bold rounded-sm transition-colors cursor-pointer ${
                      isMens
                        ? "bg-slate-700 hover:bg-white hover:text-black text-white"
                        : "bg-[#dfb689] hover:bg-white hover:text-black text-white"
                    }`}
                  >
                    {addedEngraving ? "Applied!" : "Apply"}
                  </button>
                </form>
                {addedEngraving && (
                  <p className="text-[9px] text-green-650 font-sans tracking-wider animate-pulse">
                    ✓ Custom inscription added to reservation request. Compliments of Simi.
                  </p>
                )}
              </div>
            </div>

            {/* Quick checkout actions */}
            <div className={`pt-6 border-t flex flex-col gap-3 mt-6 ${
              isMens ? "border-slate-800" : "border-blue-950/20"
            }`}>
              <button
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
                className={`w-full py-3 text-xs tracking-widest uppercase font-sans font-semibold transition-all duration-300 flex items-center justify-center gap-2 rounded-sm cursor-pointer ${
                  isMens
                    ? "bg-slate-700 text-white hover:bg-white hover:text-black"
                    : "bg-[#dfb689] text-white hover:bg-white hover:text-black"
                }`}
              >
                <ShoppingBag className="w-4 h-4 stroke-[1.5]" />
                Add to Bag
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
