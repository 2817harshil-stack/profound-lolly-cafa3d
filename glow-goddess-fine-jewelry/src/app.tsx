import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Calendar, Shield, HelpCircle, Phone, ArrowUp, CheckCircle, Package } from "lucide-react";
import SparkleBackground from "./components/SparkleBackground";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import ProductSection, { WOMEN_CATALOG_PRODUCTS, MEN_CATALOG_PRODUCTS } from "./components/ProductSection";
import ProductDetailModal from "./components/ProductDetailModal";
import AtelierManagerModal from "./components/AtelierManagerModal";
import CheckoutModal from "./components/CheckoutModal";
import InstagramSection from "./components/InstagramSection";
import AdminPortalModal from "./components/AdminPortalModal";
import { Product } from "./types";

export default function App() {
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [reservationConfirmed, setReservationConfirmed] = useState(false);
  const [lastReservedItems, setLastReservedItems] = useState<Product[]>([]);
  const [reservationNumber, setReservationNumber] = useState("");
  const [genderMode, setGenderMode] = useState<"womens" | "mens">("womens");
  const [atelierManagerOpen, setAtelierManagerOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [adminPortalOpen, setAdminPortalOpen] = useState(false);
  const [shippingDetails, setShippingDetails] = useState({ name: "", phone: "", address: "", city: "", pincode: "" });

  const isMens = genderMode === "mens";

  // Load custom products from the full-stack backend, syncing any existing localStorage products
  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch("/api/products");
        if (res.ok) {
          const serverProducts = await res.json() as Product[];
          const sampleIds = new Set(["w1", "w2", "w3", "w4", "w5", "m1", "m2", "m3", "m4", "m5"]);
          
          // Get our custom products saved in client-side localStorage
          let savedCustomProducts: Product[] = [];
          const storedCustom = localStorage.getItem("atelier_persistent_custom_products");
          const storedOld = localStorage.getItem("atelier_custom_products");
          
          if (storedCustom) {
            try {
              savedCustomProducts = JSON.parse(storedCustom) as Product[];
            } catch (err) {
              console.error("Failed to parse custom local products:", err);
            }
          } else if (storedOld) {
            try {
              savedCustomProducts = JSON.parse(storedOld) as Product[];
              // Migrate to new persistent key
              localStorage.setItem("atelier_persistent_custom_products", JSON.stringify(savedCustomProducts));
            } catch (err) {
              console.error("Failed to parse old custom local products:", err);
            }
          }
          
          // Handle case where server is completely empty (e.g. container restarted/wiped)
          if (serverProducts.length === 0) {
            const defaultSamples = [...WOMEN_CATALOG_PRODUCTS, ...MEN_CATALOG_PRODUCTS];
            const mergedProducts = [...defaultSamples, ...savedCustomProducts];
            
            // Seed the server back with default samples + any custom products we had saved!
            try {
              const syncRes = await fetch("/api/products/bulk", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(mergedProducts),
              });
              if (syncRes.ok) {
                const updated = await syncRes.json();
                setProducts(updated);
                return;
              }
            } catch (syncErr) {
              console.error("Failed to seed empty server:", syncErr);
            }
            
            setProducts(mergedProducts);
            return;
          }
          
          // If server has products, let's sync any local custom products that might be missing on the server
          const serverIdSet = new Set(serverProducts.map((p) => p.id));
          const missingOnServer = savedCustomProducts.filter((p) => !serverIdSet.has(p.id));
          
          if (missingOnServer.length > 0) {
            try {
              const syncRes = await fetch("/api/products/bulk", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(missingOnServer),
              });
              if (syncRes.ok) {
                const updated = await syncRes.json() as Product[];
                setProducts(updated);
                // Also update localStorage with all custom products now on the server
                const customOnServer = updated.filter((p) => !sampleIds.has(p.id));
                localStorage.setItem("atelier_persistent_custom_products", JSON.stringify(customOnServer));
                return;
              }
            } catch (bulkErr) {
              console.error("Failed to sync missing local products to server:", bulkErr);
            }
          }
          
          // Update local storage with the custom products currently on the server to keep them in sync
          const customOnServer = serverProducts.filter((p) => !sampleIds.has(p.id));
          localStorage.setItem("atelier_persistent_custom_products", JSON.stringify(customOnServer));
          
          setProducts(serverProducts);
        }
      } catch (err) {
        console.error("Failed to load products from server:", err);
        // Robust offline fallback to localStorage
        const defaultSamples = [...WOMEN_CATALOG_PRODUCTS, ...MEN_CATALOG_PRODUCTS];
        let savedCustomProducts: Product[] = [];
        const storedCustom = localStorage.getItem("atelier_persistent_custom_products") || localStorage.getItem("atelier_custom_products");
        if (storedCustom) {
          try {
            savedCustomProducts = JSON.parse(storedCustom);
          } catch (e) {
            console.error("Offline custom items load failed:", e);
          }
        }
        setProducts([...defaultSamples, ...savedCustomProducts]);
      }
    }
    loadProducts();
  }, []);

  const handleAddProduct = async (newProduct: Product) => {
    // Optimistic UI update
    setProducts((prev) => [newProduct, ...prev.filter((p) => p.id !== newProduct.id)]);
    
    // Save to localStorage immediately so it is never lost
    const sampleIds = new Set(["w1", "w2", "w3", "w4", "w5", "m1", "m2", "m3", "m4", "m5"]);
    if (!sampleIds.has(newProduct.id)) {
      let savedCustomProducts: Product[] = [];
      const storedCustom = localStorage.getItem("atelier_persistent_custom_products");
      if (storedCustom) {
        try {
          savedCustomProducts = JSON.parse(storedCustom) as Product[];
        } catch (e) {}
      }
      const updatedCustom = [newProduct, ...savedCustomProducts.filter((p) => p.id !== newProduct.id)];
      localStorage.setItem("atelier_persistent_custom_products", JSON.stringify(updatedCustom));
    }

    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newProduct),
      });
      if (res.ok) {
        const updated = await res.json() as Product[];
        setProducts(updated);
        const customOnServer = updated.filter((p) => !sampleIds.has(p.id));
        localStorage.setItem("atelier_persistent_custom_products", JSON.stringify(customOnServer));
      }
    } catch (err) {
      console.error("Failed to save product to server:", err);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    // Optimistic UI update
    setProducts((prev) => prev.filter((p) => p.id !== id));
    setCart((prev) => prev.filter((item) => item.id !== id));

    // Remove from local storage custom items
    let savedCustomProducts: Product[] = [];
    const storedCustom = localStorage.getItem("atelier_persistent_custom_products");
    if (storedCustom) {
      try {
        savedCustomProducts = JSON.parse(storedCustom) as Product[];
      } catch (e) {}
    }
    const updatedCustom = savedCustomProducts.filter((p) => p.id !== id);
    localStorage.setItem("atelier_persistent_custom_products", JSON.stringify(updatedCustom));

    try {
      const res = await fetch(`/api/products/${id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        const updated = await res.json() as Product[];
        setProducts(updated);
        const sampleIds = new Set(["w1", "w2", "w3", "w4", "w5", "m1", "m2", "m3", "m4", "m5"]);
        const customOnServer = updated.filter((p) => !sampleIds.has(p.id));
        localStorage.setItem("atelier_persistent_custom_products", JSON.stringify(customOnServer));
      }
    } catch (err) {
      console.error("Failed to delete product from server:", err);
    }
  };

  const handleResetToSampleProducts = async () => {
    const samples = [...WOMEN_CATALOG_PRODUCTS, ...MEN_CATALOG_PRODUCTS];
    setProducts(samples);
    
    // Clear custom products on reset
    localStorage.removeItem("atelier_persistent_custom_products");
    localStorage.removeItem("atelier_custom_products");

    try {
      const res = await fetch("/api/products/reset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ samples }),
      });
      if (res.ok) {
        const updated = await res.json();
        setProducts(updated);
      }
    } catch (err) {
      console.error("Failed to reset products on server:", err);
    }
  };

  const handleAddToCart = (product: Product) => {
    setCart((prev) => [...prev, product]);
    // Optional: show mini feedback toast
  };

  const handleRemoveFromCart = (id: string) => {
    setCart((prev) => {
      const idx = prev.findIndex((item) => item.id === id);
      if (idx > -1) {
        const next = [...prev];
        next.splice(idx, 1);
        return next;
      }
      return prev;
    });
  };

  const handleCheckoutReservation = () => {
    setCheckoutOpen(true);
  };

  const handleCheckoutSuccess = async (
    resNumber: string,
    shippingInfo: { name: string; phone: string; address: string; city: string; pincode: string }
  ) => {
    setReservationNumber(resNumber);
    setShippingDetails(shippingInfo);
    setLastReservedItems(cart);

    const computedTotal = cart.reduce((total, p) => {
      const numPrice = parseFloat(p.price.replace(/[^0-9.]/g, ""));
      return total + (isNaN(numPrice) ? 0 : numPrice);
    }, 0);

    const orderObj = {
      id: resNumber,
      name: shippingInfo.name,
      phone: shippingInfo.phone,
      address: shippingInfo.address,
      city: shippingInfo.city,
      pincode: shippingInfo.pincode,
      items: cart,
      totalPrice: computedTotal,
      date: new Date().toISOString()
    };

    try {
      await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderObj)
      });
    } catch (err) {
      console.error("Failed to save order on server:", err);
    }

    setCart([]);
    setCheckoutOpen(false);
    setReservationConfirmed(true);
  };

  const handleScrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const totalReservedPrice = lastReservedItems.reduce((total, p) => {
    const numPrice = parseFloat(p.price.replace(/[^0-9.]/g, ""));
    return total + (isNaN(numPrice) ? 0 : numPrice);
  }, 0);

  return (
    <div className={`min-h-screen relative overflow-hidden flex flex-col font-sans transition-all duration-1000 ${
      isMens ? "verde-alpi-marble text-[#f1f5f9]" : "midnight-blue-marble text-slate-100"
    }`}>
      {/* 1. Subtle, drifting points of light (sparkles from logo design) in background */}
      <SparkleBackground />

      {/* 2. Glassmorphic Fixed Navbar */}
      <Navbar
        cart={cart}
        onRemoveFromCart={handleRemoveFromCart}
        onCheckout={handleCheckoutReservation}
        onScrollToSection={handleScrollToSection}
        genderMode={genderMode}
        onGenderModeChange={setGenderMode}
        onAddToCart={handleAddToCart}
        onOpenAtelierManager={() => setAtelierManagerOpen(true)}
      />

      {/* 3. Main Content Container */}
      <main className="flex-1 w-full flex flex-col relative z-10">
        
        {/* HERO SECTION */}
        <HeroSection onCategoryClick={handleScrollToSection} genderMode={genderMode} />

        {/* PRODUCTS grid area */}
        <ProductSection
          products={products}
          onAddToCart={handleAddToCart}
          onOpenProductDetail={(p) => setSelectedProduct(p)}
          genderMode={genderMode}
          onOpenAtelierManager={() => setAtelierManagerOpen(true)}
        />

        {/* Quiet Luxury Value Proposition / Divine Guarantees */}
        <section className={`py-20 text-center relative overflow-hidden transition-all duration-1000 ${
          isMens ? "bg-[#10150e]/90 text-stone-100 border-y border-[#dfb689]/10" : "bg-[#040911]/90 text-slate-100 border-y border-[#dfb689]/10"
        }`}>
          {/* Faint gold rings in background */}
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border rounded-full pointer-events-none transition-colors duration-1000 ${
            isMens ? "border-emerald-800/10" : "border-amber-200/5"
          }`} />
          
          <div className="max-w-4xl mx-auto space-y-12 relative z-10">
            <div className="space-y-3">
              <span className={`text-[9px] uppercase tracking-[0.45em] font-sans font-medium block transition-colors duration-1000 ${
                isMens ? "text-[#dfb689]" : "text-[#dfb689]"
              }`}>
                {isMens ? "The Imperial Standard" : "The Divine Standard"}
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold tracking-wider uppercase">
                Fine Craftsmanship Assurances
              </h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left mt-8">
              <div className={`p-6 rounded border space-y-3 transition-colors duration-1000 ${
                isMens ? "bg-stone-900/40 border-stone-800/40" : "bg-slate-900/40 border-slate-800/40"
              }`}>
                <Shield className={`w-5 h-5 ${isMens ? "text-[#dfb689]" : "text-[#dfb689]"}`} />
                <h4 className="font-serif text-sm uppercase tracking-widest font-semibold text-white">
                  Laser Signature
                </h4>
                <p className="text-[11px] text-stone-400 font-sans leading-relaxed tracking-wider">
                  Every 18k creation features Simi's signature profile mark microscopically engraved directly into the bands.
                </p>
              </div>

              <div className={`p-6 rounded border space-y-3 transition-colors duration-1000 ${
                isMens ? "bg-stone-900/40 border-stone-800/40" : "bg-slate-900/40 border-slate-800/40"
              }`}>
                <Calendar className={`w-5 h-5 ${isMens ? "text-[#dfb689]" : "text-[#dfb689]"}`} />
                <h4 className="font-serif text-sm uppercase tracking-widest font-semibold text-white">
                  Bespoke Atelier Adjusts
                </h4>
                <p className="text-[11px] text-stone-400 font-sans leading-relaxed tracking-wider">
                  Select pieces are hand-finished in our atelier according to precise fit sizing specifications compiled during your live session.
                </p>
              </div>

              <div className={`p-6 rounded border space-y-3 transition-colors duration-1000 ${
                isMens ? "bg-stone-900/40 border-stone-800/40" : "bg-slate-900/40 border-slate-800/40"
              }`}>
                <Package className={`w-5 h-5 ${isMens ? "text-[#dfb689]" : "text-[#dfb689]"}`} />
                <h4 className="font-serif text-sm uppercase tracking-widest font-semibold text-white">
                  Secure White-Glove Dispatch
                </h4>
                <p className="text-[11px] text-stone-400 font-sans leading-relaxed tracking-wider">
                  Shipped within double-sealed luxury packaging via secure armored couriers. Fully insured and trackable.
                </p>
              </div>
            </div>
          </div>
        </section>
        
        {/* INSTAGRAM LIVE FEED SHOWCASE */}
        <InstagramSection isMens={isMens} />

      </main>

      {/* 4. Luxury Footer */}
      <footer className={`border-t transition-all duration-1000 py-16 px-6 font-sans text-neutral-400 ${
        isMens ? "border-emerald-950/60 bg-[#10150e]/95" : "border-[#dfb689]/10 bg-[#040911]/95"
      }`}>
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
          
          {/* Logo brand card */}
          <div className="space-y-4">
            <span className={`block font-serif text-lg tracking-[0.25em] font-bold uppercase leading-none text-white`}>
              {isMens ? "Glow Emperor" : "Glow Goddess"}
            </span>
            <span className={`block text-[8px] tracking-[0.45em] uppercase mt-1 text-[#dfb689]`}>
              {isMens ? "Elite Forging by Simi" : "Fine Jewelry by Simi"}
            </span>
            <p className="text-[10px] text-neutral-400 max-w-xs leading-relaxed tracking-wider">
              {isMens
                ? "An interactive architectural forged pavilion celebrating titanium grid structures, celestial mathematics, and bespoke metalwork. For modern deities."
                : "An interactive fine jewelry boutique celebrating divine geometry, ancient astronomical patterns, and deep luxury. Designed for modern deities."}
            </p>
          </div>

          {/* Customer relations links */}
          <div className="space-y-3">
            <h5 className="font-serif text-xs uppercase tracking-widest font-bold text-white">
              The Atelier Gateways
            </h5>
            <ul className="text-[10px] uppercase tracking-widest space-y-2 font-medium">
              <li>
                <button
                  onClick={() => handleScrollToSection("necklaces")}
                  className={`transition-colors cursor-pointer text-[#dfb689] hover:text-white`}
                >
                  The Necklaces Archive
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleScrollToSection("rings")}
                  className={`transition-colors cursor-pointer text-[#dfb689] hover:text-white`}
                >
                  The Rings Archive
                </button>
              </li>
              <li>
                <button
                  onClick={() => handleScrollToSection("bracelets")}
                  className={`transition-colors cursor-pointer text-[#dfb689] hover:text-white`}
                >
                  The Bracelets Archive
                </button>
              </li>
            </ul>
          </div>

          {/* Direct Atelier details */}
          <div className="space-y-3 text-[10px] tracking-widest uppercase">
            <h5 className="font-serif text-xs uppercase tracking-widest font-bold text-white">
              Secure Communications
            </h5>
            <div className="space-y-1 text-neutral-400 font-sans">
              <p className="flex items-center gap-2">
                <Phone className={`w-3.5 h-3.5 text-[#dfb689]`} />
                <span>{isMens ? "+1 (800) FORGE-METALS" : "+1 (800) GLOW-DIVINE"}</span>
              </p>
              <p>Email: {isMens ? "atelier@glowemperor.co" : "atelier@glowgoddess.co"}</p>
              <p className="pt-2 text-[8px] tracking-normal lowercase italic text-stone-400">
                Registered Fine Jewelry Association Member #111198.
              </p>
            </div>
          </div>
        </div>

        <div className={`max-w-7xl mx-auto border-t pt-8 mt-10 flex flex-col sm:flex-row items-center justify-between text-[8px] uppercase tracking-[0.3em] text-neutral-400 ${
          isMens ? "border-emerald-950/40" : "border-[#dfb689]/10"
        }`}>
          <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
            <p>
              © 2026 {isMens ? "Glow Emperor" : "Glow Goddess"} Fine Jewelry. Atelier of Simi S. All Sovereign Rights Reserved.
            </p>
            <span className="hidden sm:inline opacity-30">|</span>
            <button
              onClick={() => setAdminPortalOpen(true)}
              className="flex items-center gap-1.5 transition-colors font-bold cursor-pointer hover:underline underline-offset-4 text-[#dfb689] hover:text-white"
            >
              <Shield className="w-3.5 h-3.5" /> Simi's Admin Portal
            </button>
          </div>
          <button
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="flex items-center gap-1 transition-colors mt-4 sm:mt-0 font-bold cursor-pointer hover:text-[#dfb689]"
          >
            Return to Apex <ArrowUp className="w-3.5 h-3.5" />
          </button>
        </div>
      </footer>

      {/* 5. INTERACTIVE SPEC SHEET DETAILED MODALS */}
      <ProductDetailModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* 6. SECURE STEP-BY-STEP CHECKOUT PORTAL WITH UPI */}
      <CheckoutModal
        isOpen={checkoutOpen}
        onClose={() => setCheckoutOpen(false)}
        cart={cart}
        totalPrice={cart.reduce((total, p) => {
          const numPrice = parseFloat(p.price.replace(/[^0-9.]/g, ""));
          return total + (isNaN(numPrice) ? 0 : numPrice);
        }, 0)}
        onSuccess={handleCheckoutSuccess}
        isMens={isMens}
      />

      {/* 7. FULL SCREEN CHECKOUT RESERVATION RECEIPT PANEL */}
      <AnimatePresence>
        {reservationConfirmed && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.8 }}
              exit={{ opacity: 0 }}
              onClick={() => setReservationConfirmed(false)}
              className="fixed inset-0 bg-[#0a0a0a] backdrop-blur-md"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 30 }}
              className={`relative max-w-lg w-full border p-8 text-center rounded-sm shadow-2xl z-10 space-y-6 ${
                isMens
                  ? "bg-[#111419] border-slate-800 text-white"
                  : "bg-[#0c121c] border-blue-900/30 text-white"
              }`}
              id="checkout-receipt-board"
            >
              <div className={`w-16 h-16 rounded-full border flex items-center justify-center mx-auto animate-pulse ${
                isMens
                  ? "bg-slate-800/60 border-slate-700 text-slate-300"
                  : "bg-[#dfb689]/10 border-blue-900/20 text-[#dfb689]"
              }`}>
                <CheckCircle className="w-8 h-8" />
              </div>

              <div className="space-y-1.5">
                <span className={`text-[10px] uppercase tracking-[0.4em] font-sans font-bold block ${
                  isMens ? "text-slate-400" : "text-[#dfb689]"
                }`}>
                  Sovereign Reservation Sealed
                </span>
                <h3 className="font-serif text-2xl font-bold uppercase tracking-wider text-white">
                  Atelier Lock secured
                </h3>
                <p className="text-xs font-sans text-stone-400 max-w-sm mx-auto leading-relaxed">
                  Your curated selection has been cataloged and locked in our digital vaults. No other collector can reserve these pieces.
                </p>
              </div>

              {/* Order Specs card */}
              <div className={`p-4 border rounded text-left space-y-4 ${
                isMens ? "bg-[#161a20] border-slate-800" : "bg-[#0b1019] border-blue-950/40"
              }`}>
                <div className={`flex justify-between items-center border-b pb-3 ${
                  isMens ? "border-slate-800" : "border-blue-950/40"
                }`}>
                  <div>
                    <span className={`block text-[8px] uppercase tracking-widest font-bold ${
                      isMens ? "text-slate-400" : "text-[#dfb689]"
                    }`}>Reservation Registry</span>
                    <span className="block text-sm font-sans font-bold text-slate-100">{reservationNumber}</span>
                  </div>
                  <div className="text-right">
                    <span className={`block text-[8px] uppercase tracking-widest font-bold ${
                      isMens ? "text-slate-400" : "text-[#dfb689]"
                    }`}>Insured Value</span>
                    <span className="block text-sm font-mono font-bold text-white">
                      {totalReservedPrice > 0 ? `₹${totalReservedPrice.toLocaleString("en-IN")} INR` : "Price on Request"}
                    </span>
                  </div>
                </div>

                <div className="space-y-2.5 max-h-36 overflow-y-auto">
                  {lastReservedItems.map((item, index) => (
                    <div key={index} className="flex items-center gap-3 text-xs font-sans">
                      <img src={item.imageUrl} alt={item.name} referrerPolicy="no-referrer" className="w-10 h-10 object-cover rounded bg-[#0c0d10]" />
                      <div>
                        <p className="font-serif font-bold leading-tight text-white">{item.name}</p>
                        <p className={`text-[9px] tracking-wider mt-0.5 ${
                          isMens ? "text-[#94a3b8]" : "text-[#dfb689]"
                        }`}>{item.material} • {item.carat}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Shipping & Delivery Details */}
                <div className={`pt-3 border-t text-left text-[11px] font-sans space-y-1 transition-colors ${
                  isMens ? "border-slate-800 text-slate-300" : "border-blue-950/40 text-slate-300"
                }`}>
                  <span className={`block text-[8px] uppercase tracking-widest font-bold ${
                    isMens ? "text-slate-400" : "text-[#dfb689]"
                  }`}>Secure Dispatch Destination</span>
                  <div className="font-bold">{shippingDetails.name} • {shippingDetails.phone}</div>
                  <div className="opacity-80 leading-snug">{shippingDetails.address}</div>
                </div>

                <div className="pt-2 border-t border-neutral-100/10 text-[10px] leading-relaxed text-neutral-400">
                  <p className="font-serif italic font-semibold text-center mb-1 text-white">
                    {isMens ? "“The strength is now yours.”" : "“The glow is now yours.”"}
                  </p>
                  <p className="text-center text-[9px] text-neutral-450 leading-relaxed font-sans">
                    Your online payment has been submitted. Simi's concierge team will review the transaction and coordinate secure white-glove transport to your registered physical location.
                  </p>
                </div>
              </div>

              <button
                onClick={() => setReservationConfirmed(false)}
                className={`w-full py-3.5 text-xs tracking-widest font-sans font-bold uppercase transition-colors rounded-sm cursor-pointer ${
                  isMens
                    ? "bg-slate-700 hover:bg-white hover:text-black text-white"
                    : "bg-[#dfb689] hover:bg-white hover:text-black text-white"
                }`}
              >
                Return to Sovereign Archive
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <AtelierManagerModal
        isOpen={atelierManagerOpen}
        onClose={() => setAtelierManagerOpen(false)}
        products={products}
        onAddProduct={handleAddProduct}
        onDeleteProduct={handleDeleteProduct}
        onResetToSampleProducts={handleResetToSampleProducts}
        genderMode={genderMode}
      />

      <AdminPortalModal
        isOpen={adminPortalOpen}
        onClose={() => setAdminPortalOpen(false)}
        isMens={isMens}
      />
    </div>
  );
}
