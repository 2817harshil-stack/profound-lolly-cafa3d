import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ShoppingBag, Moon, Sun, Menu, X, ArrowRight, Trash2, Plus, Instagram } from "lucide-react";
import GlowGoddessLogo from "./GlowGoddessLogo";
import { Product } from "../types";

interface NavbarProps {
  cart: Product[];
  onRemoveFromCart: (id: string) => void;
  onCheckout: () => void;
  onScrollToSection: (sectionId: string) => void;
  genderMode?: "womens" | "mens";
  onGenderModeChange?: (mode: "womens" | "mens") => void;
  onAddToCart: (p: Product) => void;
  onOpenAtelierManager: () => void;
}

export default function Navbar({
  cart,
  onRemoveFromCart,
  onCheckout,
  onScrollToSection,
  genderMode = "womens",
  onGenderModeChange,
  onAddToCart,
  onOpenAtelierManager
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [bagOpen, setBagOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const isMens = genderMode === "mens";

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const totalCartPrice = cart.reduce((total, p) => {
    const numPrice = parseFloat(p.price.replace(/[^0-9.]/g, ""));
    return total + (isNaN(numPrice) ? 0 : numPrice);
  }, 0);

  return (
    <>
      <header
        id="luxury-header"
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-500 ${
          scrolled
            ? isMens
              ? "bg-[#10150e]/95 backdrop-blur-md border-b border-emerald-950/60 py-2 shadow-md"
              : "bg-[#060b13]/95 backdrop-blur-md border-b border-blue-950/40 py-2 shadow-md"
            : "bg-transparent py-4 border-b border-transparent"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-18 flex items-center justify-between">
          {/* Logo Brand Group */}
          <button
            onClick={() => onScrollToSection("hero")}
            className="flex items-center gap-1.5 sm:gap-3 group text-left cursor-pointer"
            id="nav-logo-btn"
          >
            <GlowGoddessLogo
              className="w-9 h-9 sm:w-12 sm:h-12 transition-transform duration-700 group-hover:rotate-180"
              id="header-logo"
              genderMode={genderMode}
            />
            <div>
              <span className={`block font-serif text-[13px] sm:text-base md:text-lg tracking-[0.2em] sm:tracking-[0.25em] font-medium leading-none uppercase transition-colors duration-1000 group-hover:text-[#dfb689] text-white`}>
                {isMens ? "Glow Emperor" : "Glow Goddess"}
              </span>
              <span className={`hidden min-[400px]:block text-[7px] sm:text-[8px] tracking-[0.35em] sm:tracking-[0.45em] uppercase font-sans mt-1 transition-colors duration-1000 text-[#dfb689]`}>
                {isMens ? "Atelier Simi // Homme" : "Fine Jewelry by Simi"}
              </span>
            </div>
          </button>

          {/* Elegant Segmented Switch (FOR HER / FOR HIM) */}
          <div className="flex items-center mx-1 sm:mx-2">
            <div className={`relative flex items-center p-0.5 rounded-full border text-[8px] sm:text-[9px] font-sans font-semibold uppercase tracking-[0.1em] transition-all duration-700 ${
              isMens ? "bg-[#141d11] border-emerald-900/40" : "bg-[#0b1320] border-blue-900/40"
            }`}>
              {/* Sliding backdrop */}
              <motion.div
                layout
                className={`absolute inset-y-0.5 rounded-full z-0 ${
                  isMens ? "bg-emerald-800/40" : "bg-blue-800/40"
                }`}
                style={{
                  left: genderMode === "womens" ? "2px" : "50%",
                  right: genderMode === "womens" ? "50%" : "2px"
                }}
                transition={{ type: "spring", stiffness: 350, damping: 25 }}
              />

              <button
                onClick={() => onGenderModeChange?.("womens")}
                className={`relative px-1.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full z-10 transition-colors duration-500 cursor-pointer ${
                  genderMode === "womens"
                    ? "text-white font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                For Her
              </button>

              <button
                onClick={() => onGenderModeChange?.("mens")}
                className={`relative px-1.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full z-10 transition-colors duration-500 cursor-pointer ${
                  genderMode === "mens"
                    ? "text-white font-bold"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                For Him
              </button>
            </div>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs tracking-[0.25em] font-sans font-medium uppercase text-slate-300">
            {["necklaces", "rings", "bracelets", "earrings"]
              .filter((sec) => !(isMens && sec === "earrings"))
              .map((sec) => {
                const label = isMens && sec === "necklaces" ? "Chains" : (sec === "necklaces" ? "Necklaces" : sec.charAt(0).toUpperCase() + sec.slice(1));
                return (
                  <button
                    key={sec}
                    onClick={() => onScrollToSection(sec)}
                    className={`relative py-2 transition-all duration-300 cursor-pointer group ${
                      isMens ? "hover:text-white" : "hover:text-[#dfb689]"
                    }`}
                  >
                    {label}
                    <span className={`absolute bottom-0 left-0 w-0 h-[1px] transition-all duration-300 group-hover:w-full ${
                      isMens ? "bg-white" : "bg-[#dfb689]"
                    }`} />
                  </button>
                );
              })}
          </nav>

          {/* User actions */}
          <div className="flex items-center gap-1.5 sm:gap-4">
            {/* Shopping Bag trigger */}
            <button
              onClick={() => setBagOpen(true)}
              className={`relative p-2 sm:p-2.5 transition-all duration-300 cursor-pointer rounded-full ${
                isMens
                  ? "text-white hover:text-[#94a3b8] hover:bg-[#141d11]"
                  : "text-white hover:text-[#dfb689] hover:bg-blue-950/45"
              }`}
              id="shopping-bag-trigger"
              aria-label="Open Shopping Bag"
            >
              <ShoppingBag className="w-5 h-5 stroke-[1.5]" />
              {cart.length > 0 && (
                <motion.span
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  className={`absolute -top-1 -right-1 text-[9px] font-sans font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center border-2 ${
                    isMens
                      ? "bg-white text-emerald-950 border-[#10150e]"
                      : "bg-[#dfb689] text-[#faf9f6] border-[#060b13]"
                  }`}
                >
                  {cart.length}
                </motion.span>
              )}
            </button>

            {/* Highlights Instagram Link */}
            <a
              href="https://www.instagram.com/glowgoddess_1111?igsh=MTRyeXh1amt5YjFmZQ=="
              target="_blank"
              rel="noopener noreferrer"
              className={`hidden lg:flex items-center gap-2 border px-5 py-2.5 text-[10px] tracking-[0.25em] font-sans font-bold uppercase transition-all duration-500 rounded-sm cursor-pointer shadow-sm ${
                isMens
                  ? "border-[#dfb689]/40 bg-gradient-to-r from-emerald-950 to-[#141d11] text-[#dfb689] hover:border-[#dfb689] hover:text-white"
                  : "border-[#dfb689]/40 bg-gradient-to-r from-blue-950 to-[#070e17] text-[#dfb689] hover:border-[#dfb689] hover:text-white"
              }`}
            >
              <Instagram className="w-3.5 h-3.5" />
              Follow @glowgoddess_1111
            </a>

            {/* Atelier Manager Button */}
            <button
              onClick={onOpenAtelierManager}
              className={`hidden lg:flex items-center gap-2 border px-5 py-2.5 text-[10px] tracking-[0.25em] font-sans font-medium uppercase transition-all duration-500 rounded-sm cursor-pointer ${
                isMens
                  ? "border-[#dfb689]/40 bg-emerald-950/20 text-[#dfb689] hover:bg-[#dfb689] hover:text-white"
                  : "border-[#dfb689]/40 bg-blue-950/20 text-[#dfb689] hover:bg-[#dfb689] hover:text-white"
              }`}
              id="nav-manager-btn"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              Atelier Manager
            </button>

            {/* Hamburger menu trigger (always visible on all screen sizes) */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className={`relative p-2 sm:p-2.5 transition-all duration-300 cursor-pointer rounded-full ${
                isMens
                  ? "text-white hover:text-[#94a3b8] hover:bg-[#141d11]"
                  : "text-white hover:text-[#dfb689] hover:bg-blue-950/45"
              }`}
              id="boutique-menu-trigger"
              aria-label="Open Menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5 stroke-[1.5]" /> : <Menu className="w-5 h-5 stroke-[1.5]" />}
            </button>
          </div>
        </div>
      </header>

      {/* Boutique Drawer Navigation (Slideout from right) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-[#0a0a0a] z-50 cursor-pointer"
            />

            {/* Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className={`fixed right-0 top-0 bottom-0 w-full max-w-md shadow-2xl z-50 flex flex-col justify-between transition-colors duration-1000 ${
                isMens ? "bg-[#10150e] text-slate-100 border-l border-emerald-950/60" : "bg-[#060b13]/98 text-slate-100 border-l border-blue-900/20"
              }`}
              id="boutique-menu-drawer"
            >
              {/* Header */}
              <div className={`p-6 border-b flex items-center justify-between ${
                isMens ? "border-emerald-950/60" : "border-blue-900/20"
              }`}>
                <div>
                  <h3 className="font-serif text-xl tracking-wider uppercase font-semibold text-white">
                    {isMens ? "Atelier Menu" : "Boutique Menu"}
                  </h3>
                  <p className="text-[10px] font-sans text-neutral-500 uppercase tracking-widest mt-1">
                    Fine Jewelry & Admin Access
                  </p>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 transition-colors rounded-full cursor-pointer text-slate-400 hover:text-white hover:bg-white/5"
                  aria-label="Close Menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="flex-1 overflow-y-auto p-8 space-y-8 flex flex-col justify-center">
                <div>
                  <span className="text-[9px] uppercase tracking-[0.3em] opacity-40 font-bold block mb-4">
                    Collections
                  </span>
                  <div className="space-y-6">
                    {["necklaces", "rings", "bracelets", "earrings"]
                       .filter((sec) => !(isMens && sec === "earrings"))
                       .map((sec, idx) => {
                          const label = isMens && sec === "necklaces" ? "Chains" : (sec === "necklaces" ? "Necklaces" : sec.charAt(0).toUpperCase() + sec.slice(1));
                          const romNum = ["I", "II", "III", "IV"][idx];
                          return (
                            <button
                              key={sec}
                              onClick={() => {
                                onScrollToSection(sec);
                                setMobileMenuOpen(false);
                              }}
                              className="w-full text-left py-2 flex items-baseline gap-4 group transition-colors duration-300 text-slate-300 hover:text-white"
                            >
                              <span className="font-mono text-xs opacity-30 group-hover:opacity-60 transition-opacity">
                                {romNum} //
                              </span>
                              <span className="font-serif text-2xl tracking-wider font-medium uppercase relative">
                                {label}
                               <span className={`absolute bottom-0 left-0 w-0 h-[1.5px] transition-all duration-300 group-hover:w-full ${
                                 isMens ? "bg-white" : "bg-[#dfb689]"
                               }`} />
                              </span>
                            </button>
                          );
                       })}
                  </div>
                </div>

                <div className={`border-t pt-8 space-y-4 ${
                  isMens ? "border-emerald-950/60" : "border-blue-900/20"
                }`}>
                  <span className="text-[9px] uppercase tracking-[0.3em] opacity-40 font-bold block mb-2">
                    Social & Atelier Services
                  </span>
                  
                  <a
                    href="https://www.instagram.com/glowgoddess_1111?igsh=MTRyeXh1amt5YjFmZQ=="
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-3.5 px-4 text-xs tracking-[0.2em] font-sans font-bold uppercase transition-all duration-300 flex items-center justify-center gap-2 rounded-sm cursor-pointer border ${
                      isMens
                        ? "border-[#dfb689]/60 bg-gradient-to-r from-emerald-950 to-[#141d11] text-[#dfb689] hover:border-[#dfb689] hover:text-white"
                        : "border-[#dfb689]/60 bg-gradient-to-r from-blue-950 to-[#070e17] text-[#dfb689] hover:border-[#dfb689] hover:text-white"
                    }`}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <Instagram className="w-4 h-4" />
                    Follow @glowgoddess_1111
                  </a>

                  <button
                    onClick={() => {
                      onOpenAtelierManager();
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full py-3.5 px-4 text-xs tracking-[0.2em] font-sans font-medium uppercase transition-all duration-300 rounded-sm cursor-pointer border ${
                      isMens
                        ? "border-[#dfb689]/40 bg-emerald-950/10 text-[#dfb689] hover:bg-emerald-900/20"
                        : "border-[#dfb689]/40 bg-blue-950/10 text-[#dfb689] hover:bg-blue-900/20"
                    }`}
                  >
                    <Plus className="w-4 h-4 mr-1 inline-block" />
                    Atelier Manager
                  </button>
                </div>
              </div>

              {/* Footer Quote */}
              <div className={`p-6 border-t text-center transition-colors ${
                isMens ? "bg-[#141d11]/35 border-emerald-950/60" : "bg-blue-950/20 border-blue-900/20"
              }`}>
                <p className="font-serif text-xs italic opacity-60 leading-relaxed max-w-[280px] mx-auto text-slate-300">
                  {isMens
                    ? "Obsidian statement pieces forged for the modern patriarch. Command your presence."
                    : "A legacy of silent luxury curated by master designer Simi. Wear your glow."}
                </p>
                <p className="text-[8px] tracking-[0.3em] uppercase opacity-35 font-semibold mt-3 text-slate-400">
                  ✦ Atelier Simi S. ✦
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Shopping Bag Drawer (Slideout from right) */}
      <AnimatePresence>
        {bagOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setBagOpen(false)}
              className="fixed inset-0 bg-[#0a0a0a] z-50 cursor-pointer"
            />

            {/* Panel */}
            <motion.div
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 300 }}
              className={`fixed right-0 top-0 bottom-0 w-full max-w-md shadow-2xl z-50 flex flex-col justify-between transition-colors duration-1000 ${
                isMens ? "bg-[#10150e] text-slate-100 border-l border-emerald-950/60" : "bg-[#060b13]/98 text-slate-100 border-l border-blue-900/20"
              }`}
              id="shopping-bag-drawer"
            >
              {/* Header */}
              <div className={`p-6 border-b flex items-center justify-between ${
                isMens ? "border-emerald-950/60" : "border-blue-900/20"
              }`}>
                <div>
                  <h3 className="font-serif text-xl tracking-wider uppercase font-semibold text-white">
                    {isMens ? "Your Dynasty Bag" : "Your Atelier Bag"}
                  </h3>
                  <p className="text-[10px] font-sans text-neutral-500 uppercase tracking-widest mt-1">
                    Bespoke Selection ({cart.length} item{cart.length === 1 ? "" : "s"})
                  </p>
                </div>
                <button
                  onClick={() => setBagOpen(false)}
                  className="p-2 transition-colors rounded-full cursor-pointer text-slate-400 hover:text-white hover:bg-white/5"
                  aria-label="Close Shopping Bag"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Items List */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {cart.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center space-y-4">
                    <div className="w-16 h-16 rounded-full flex items-center justify-center bg-[#dfb689]/10">
                      <ShoppingBag className="w-6 h-6 opacity-70 text-[#dfb689]" />
                    </div>
                    <div>
                      <p className="font-serif text-md text-slate-200">Your bag is empty</p>
                      <p className="text-xs text-neutral-400 mt-1 max-w-[220px] mx-auto">
                        {isMens
                          ? "Explore our dark obsidian designs and carve your royal signature statement."
                          : "Explore our radiant masterpieces and curate your glowing statement."}
                      </p>
                    </div>
                    <button
                      onClick={() => setBagOpen(false)}
                      className="border px-6 py-2.5 text-[10px] tracking-widest uppercase font-sans mt-4 transition-all rounded-sm cursor-pointer border-[#dfb689] text-[#dfb689] hover:bg-[#dfb689] hover:text-white"
                    >
                      Return to Gallery
                    </button>
                  </div>
                ) : (
                  cart.map((item, index) => (
                    <motion.div
                      layout
                      key={`${item.id}-${index}`}
                      initial={{ opacity: 0, y: 15 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: 50 }}
                      className={`flex items-center gap-4 p-3 rounded border shadow-sm transition-colors ${
                        isMens ? "bg-[#141d11] border-emerald-950/60" : "bg-[#0b1320] border-blue-900/20"
                      }`}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-18 h-18 object-cover rounded bg-neutral-150 border border-neutral-100 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="font-serif text-sm font-semibold truncate leading-tight text-white">
                          {item.name}
                        </h4>
                        <p className="text-[10px] font-sans tracking-widest mt-1 text-[#dfb689]">
                          {item.material} • {item.carat}
                        </p>
                        <p className="text-xs font-mono font-medium mt-1 text-slate-300">
                          {item.price}
                        </p>
                      </div>
                      <button
                        onClick={() => onRemoveFromCart(item.id)}
                        className="p-2 rounded transition-all cursor-pointer text-slate-400 hover:text-red-400 hover:bg-red-500/10"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  ))
                )}
              </div>

              {/* Footer */}
              {cart.length > 0 && (
                <div className={`p-6 border-t space-y-4 transition-colors ${
                  isMens ? "bg-[#141d11]/80 border-emerald-950/60" : "bg-[#0b1320]/80 border-blue-900/20"
                }`}>
                  <div className={`flex justify-between items-end border-b pb-4 ${
                    isMens ? "border-emerald-950/60" : "border-blue-900/20"
                  }`}>
                    <div>
                      <p className="text-[10px] text-neutral-400 uppercase tracking-wider font-sans">
                        Estimated Luxury Total
                      </p>
                      <p className="text-[9px] italic font-sans text-[#dfb689]">
                        Complimentary bespoke white-glove shipping
                      </p>
                    </div>
                    <span className="font-serif text-xl font-bold text-white">
                      {totalCartPrice > 0 ? `₹${totalCartPrice.toLocaleString("en-IN")} INR` : "Price on Request"}
                    </span>
                  </div>

                  <button
                    onClick={onCheckout}
                    className="w-full py-3.5 text-xs tracking-[0.25em] font-sans font-semibold uppercase transition-all duration-300 flex items-center justify-center gap-2 rounded-sm cursor-pointer bg-[#dfb689] text-white hover:bg-white hover:text-black"
                  >
                    Proceed to Reserve
                    <ArrowRight className="w-4 h-4 stroke-[1.5]" />
                  </button>
                </div>
              )}
            </motion.div>
          </>
        )}
      </AnimatePresence>

    </>
  );
}
