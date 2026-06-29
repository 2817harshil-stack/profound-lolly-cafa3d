import { useState, useRef, DragEvent, ChangeEvent, FormEvent, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, Upload, Trash2, Plus, AlertCircle, FileImage, Layers, Lock, ShieldAlert } from "lucide-react";
import { Product } from "../types";

interface AtelierManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  products: Product[];
  onAddProduct: (p: Product) => void;
  onDeleteProduct: (id: string) => void;
  onResetToSampleProducts: () => void;
  genderMode?: "womens" | "mens";
}

export default function AtelierManagerModal({
  isOpen,
  onClose,
  products,
  onAddProduct,
  onDeleteProduct,
  onResetToSampleProducts,
  genderMode = "womens"
}: AtelierManagerModalProps) {
  const isMens = genderMode === "mens";
  const [activeTab, setActiveTab] = useState<"list" | "add">("list");
  
  // Passcode Lock States for Viewer Prevention
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [passcodeError, setPasscodeError] = useState("");

  const handlePasscodeSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (passcode === "1234" || passcode.toLowerCase() === "simi2026") {
      setIsAuthenticated(true);
      setPasscodeError("");
    } else {
      setPasscodeError("Invalid Administrator Passcode.");
    }
  };
  
  // Form States
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [material, setMaterial] = useState("");
  const [carat, setCarat] = useState("");
  const [description, setDescription] = useState("");
  const [longDescription, setLongDescription] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [category, setCategory] = useState<"rings" | "necklaces" | "bracelets" | "earrings">("rings");
  const [targetCollection, setTargetCollection] = useState<"womens" | "mens">("womens");
  const [featuresInput, setFeaturesInput] = useState("");
  
  // Image Upload States
  const [imageSource, setImageSource] = useState<"upload" | "url">("upload");
  const [imageUrls, setImageUrls] = useState<string[]>([]);
  const [urlInput, setUrlInput] = useState("");
  const [dragActive, setDragActive] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [formError, setFormError] = useState("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset errors when tab is changed or modal toggled open
  useEffect(() => {
    if (isOpen) {
      setFormError("");
      setUploadError("");
    }
  }, [isOpen, activeTab]);

  if (!isOpen) return null;

  // Handle Drag & Drop
  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFiles = (files: FileList) => {
    setUploadError("");
    const fileArray = Array.from(files);
    
    fileArray.forEach((file) => {
      // Check file type
      if (!file.type.startsWith("image/")) {
        setUploadError("Some files were skipped because they are not valid images.");
        return;
      }

      // Check size (allow up to 2MB since it's full-stack server backend now)
      if (file.size > 2 * 1024 * 1024) {
        setUploadError("Some files were skipped because they exceed 2MB.");
        return;
      }

      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === "string") {
          const res = reader.result;
          setImageUrls((prev) => {
            if (prev.includes(res)) return prev;
            return [...prev, res];
          });
        }
      };
      reader.onerror = () => {
        setUploadError("Failed to process some image files.");
      };
      reader.readAsDataURL(file);
    });
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFiles(e.dataTransfer.files);
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFiles(e.target.files);
    }
  };

  const handleAddUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (!trimmed.startsWith("http://") && !trimmed.startsWith("https://")) {
      setUploadError("Please provide a valid absolute URL starting with http:// or https://");
      return;
    }
    setImageUrls((prev) => {
      if (prev.includes(trimmed)) return prev;
      return [...prev, trimmed];
    });
    setUrlInput("");
    setUploadError("");
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!name.trim()) {
      setFormError("Product name is required.");
      return;
    }
    if (!price.trim()) {
      setFormError("Price is required.");
      return;
    }
    if (imageUrls.length === 0) {
      setFormError("Please upload at least one image or provide an image URL.");
      return;
    }

    const firstImageUrl = imageUrls[0];
    const featuresArray = featuresInput
      .split(",")
      .map(item => item.trim())
      .filter(item => item.length > 0);

    // Create unique ID prefixed with collection gender for detail routing
    const prefix = targetCollection === "mens" ? "m" : "w";
    const customId = `${prefix}-custom-${Date.now()}`;

    const newProduct: Product = {
      id: customId,
      name,
      price: price.startsWith("₹") ? price : `₹${parseFloat(price.replace(/,/g, "")).toLocaleString("en-IN")}`,
      description: description || "Exclusive handcrafted piece.",
      longDescription: longDescription || `${name} is an exquisite creation forged with precise craftsmanship, designed for sovereign elegance.`,
      material: material || "18k Yellow Gold",
      carat: carat || "1.0ct Celestial Gem",
      imageUrl: firstImageUrl,
      imageUrls: imageUrls,
      features: featuresArray.length > 0 ? featuresArray : ["Bespoke handcrafted finish", "Ethically sourced precious stones", "Atelier Signature design"],
      dimensions: dimensions || "Standard Fit sizing compiled at reservation",
      category
    };

    onAddProduct(newProduct);
    
    // Reset Form
    setName("");
    setPrice("");
    setMaterial("");
    setCarat("");
    setDescription("");
    setLongDescription("");
    setDimensions("");
    setFeaturesInput("");
    setUrlInput("");
    setImageUrls([]);
    setUploadError("");
    setFormError("");
    setActiveTab("list");
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Glassmorphic dark backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0a0a0a] backdrop-blur-md cursor-pointer"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className={`relative border w-full max-w-3xl rounded shadow-2xl overflow-hidden flex flex-col max-h-[85vh] z-10 transition-colors duration-700 ${
            isMens
              ? "verde-alpi-marble border-emerald-950/60 text-slate-100"
              : "midnight-blue-marble border-blue-900/30 text-white"
          }`}
          id="atelier-manager-modal"
        >
          {/* Header */}
          <div className={`p-6 border-b flex items-center justify-between ${
            isMens ? "border-emerald-950/50 bg-[#10150e]/90" : "border-blue-950/40 bg-[#040914]/90"
          }`}>
            <div>
              <span className={`text-[9px] uppercase tracking-[0.4em] font-sans font-bold block ${
                isMens ? "text-slate-400" : "text-[#dfb689]"
              }`}>
                Simi's Collection Hub
              </span>
              <h3 className="font-serif text-xl sm:text-2xl font-bold uppercase tracking-wider text-white">
                Atelier Portfolio Manager
              </h3>
            </div>
            <button
              onClick={onClose}
              className={`p-2 rounded-full cursor-pointer transition-colors ${
                isMens
                  ? "hover:bg-[#10150e]/60 text-slate-400 hover:text-white"
                  : "hover:bg-blue-950/20 text-stone-400 hover:text-white"
              }`}
              aria-label="Close Manager"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {!isAuthenticated ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6 my-auto">
              <div className={`p-4 rounded-full border ${
                isMens 
                  ? "bg-emerald-950/20 border-emerald-900/30 text-slate-400" 
                  : "bg-blue-950/20 border-blue-900/30 text-[#dfb689]"
              }`}>
                <Lock className="w-8 h-8 stroke-[1.5]" />
              </div>
              <div className="space-y-2 max-w-sm">
                <h4 className="font-serif text-lg font-bold uppercase tracking-wider text-white">
                  ATELIER SECURITY PORTAL
                </h4>
                <p className={`text-xs ${isMens ? "text-slate-400" : "text-stone-400"}`}>
                  Access to the portfolio manager is locked for public viewers. If you are the owner, please enter your administrator passcode.
                </p>
              </div>
              <form onSubmit={handlePasscodeSubmit} className="w-full max-w-xs space-y-3">
                <input
                  type="password"
                  placeholder="Enter Passcode"
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  className={`w-full text-center focus:outline-none p-3 text-xs rounded font-sans transition-all duration-300 tracking-widest ${
                    isMens
                      ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                      : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                  }`}
                  autoFocus
                />
                {passcodeError && (
                  <p className="text-red-500 text-[10px] font-sans font-semibold tracking-wide flex items-center justify-center gap-1">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    {passcodeError}
                  </p>
                )}
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className={`flex-1 py-2.5 text-[10px] tracking-widest uppercase font-sans font-semibold border rounded-sm cursor-pointer transition-colors ${
                      isMens
                        ? "border-emerald-950/60 text-slate-400 hover:text-white"
                        : "border-blue-950/40 text-slate-400 hover:text-white"
                    }`}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className={`flex-1 py-2.5 text-[10px] tracking-widest uppercase font-sans font-bold rounded-sm cursor-pointer transition-all duration-300 ${
                      isMens
                        ? "bg-white text-black hover:bg-slate-200"
                        : "bg-[#dfb689] text-white hover:bg-white hover:text-black"
                    }`}
                  >
                    Authenticate
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <>
              {/* Tab Navigation */}
              <div className={`flex border-b text-xs tracking-widest uppercase font-sans font-semibold ${
                isMens ? "border-emerald-950/40 bg-[#10150e]/95" : "border-blue-950/30 bg-[#040914]/95"
              }`}>
                <button
                  onClick={() => setActiveTab("list")}
                  className={`flex-1 py-3 text-center border-b-2 transition-all cursor-pointer ${
                    activeTab === "list"
                      ? isMens
                        ? "border-white text-white bg-[#10150e]/60"
                        : "border-[#dfb689] text-[#dfb689] bg-blue-950/40"
                      : isMens
                        ? "border-transparent text-slate-400 hover:text-slate-200"
                        : "border-transparent text-stone-400 hover:text-white"
                  }`}
                >
                  Active Creations ({products.length})
                </button>
                <button
                  onClick={() => setActiveTab("add")}
                  className={`flex-1 py-3 text-center border-b-2 transition-all cursor-pointer ${
                    activeTab === "add"
                      ? isMens
                        ? "border-white text-white bg-[#10150e]/60"
                        : "border-[#dfb689] text-[#dfb689] bg-blue-950/40"
                      : isMens
                        ? "border-transparent text-slate-400 hover:text-slate-200"
                        : "border-transparent text-stone-400 hover:text-white"
                  }`}
                >
                  Upload New Jewelry Piece
                </button>
              </div>

              {/* Scrollable Content Container */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {activeTab === "list" ? (
                  <div className="space-y-4">
                    {products.length === 0 ? (
                      <div className="text-center py-16 space-y-4 border border-dashed rounded p-6">
                        <Upload className={`w-8 h-8 mx-auto stroke-[1.2] ${isMens ? "text-slate-500" : "text-[#dfb689]"}`} />
                        <div className="space-y-1">
                          <p className="font-serif text-sm uppercase tracking-widest font-bold">Your Atelier is Empty</p>
                          <p className="text-xs text-neutral-400 max-w-md mx-auto">
                            You have removed the pre-loaded items. Create your customized catalog by manually uploading your pieces.
                          </p>
                        </div>
                        <div className="flex justify-center gap-3 pt-2">
                          <button
                            onClick={() => setActiveTab("add")}
                            className={`px-4 py-2 text-[10px] uppercase font-sans font-bold tracking-widest rounded-sm transition-all cursor-pointer ${
                              isMens ? "bg-white text-black hover:bg-slate-200" : "bg-[#dfb689] text-white hover:bg-white hover:text-black"
                            }`}
                          >
                            Add First Piece
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="flex justify-between items-center pb-2">
                          <h4 className="text-[10px] uppercase tracking-widest font-sans font-bold text-stone-400">
                            Live Showcase Archive
                          </h4>
                        </div>

                        <div className="grid grid-cols-1 gap-3 max-h-[50vh] overflow-y-auto pr-1">
                          {products.map((p) => {
                            const isMensProduct = p.id.startsWith("m");
                            return (
                              <div
                                key={p.id}
                                className={`flex items-center gap-4 p-3 rounded border transition-colors ${
                                  isMens
                                    ? "bg-[#10150e]/95 border-emerald-950/60"
                                    : "bg-[#040914]/95 border-blue-950/60"
                                }`}
                              >
                                <div className="relative flex-shrink-0">
                                  <img
                                    src={p.imageUrl}
                                    alt={p.name}
                                    referrerPolicy="no-referrer"
                                    className="w-14 h-14 object-cover rounded bg-stone-100 border"
                                  />
                                  {p.imageUrls && p.imageUrls.length > 1 && (
                                    <span className="absolute -bottom-1 -right-1 text-[8px] px-1 bg-black text-white rounded font-mono border border-stone-800 scale-90">
                                      {p.imageUrls.length}
                                    </span>
                                  )}
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-1.5">
                                    <h5 className={`font-serif text-xs font-bold uppercase truncate ${
                                      isMens ? "text-white" : "text-white"
                                    }`}>
                                      {p.name}
                                    </h5>
                                    <span className={`text-[8px] uppercase px-1.5 py-0.5 rounded font-mono ${
                                      isMensProduct
                                        ? "bg-slate-800 text-slate-300"
                                        : "bg-amber-100 text-[#dfb689]"
                                    }`}>
                                      {isMensProduct ? "Him" : "Her"}
                                    </span>
                                  </div>
                                  <p className={`text-[10px] font-sans truncate tracking-wider mt-0.5 ${
                                    isMens ? "text-slate-400" : "text-stone-500"
                                  }`}>
                                    {p.category} • {p.material} • {p.carat}
                                  </p>
                                  <p className="text-[10px] font-mono font-semibold mt-0.5 text-stone-400">
                                    {p.price}
                                  </p>
                                </div>
                                <button
                                  onClick={() => onDeleteProduct(p.id)}
                                  className={`p-2 rounded hover:bg-red-500/10 hover:text-red-500 transition-colors cursor-pointer ${
                                    isMens ? "text-slate-500" : "text-neutral-400"
                                  }`}
                                  title="Delete Item"
                                  aria-label="Delete Creation"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {formError && (
                      <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded text-red-500 text-xs flex items-center gap-2 font-sans font-medium tracking-wide">
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                        <span>{formError}</span>
                      </div>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* Name field */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] uppercase tracking-widest font-sans font-bold text-neutral-400">
                          Product Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="E.g. Sovereign Halo Ring"
                          className={`w-full focus:outline-none p-3 text-xs rounded font-sans transition-all duration-300 ${
                            isMens
                              ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                              : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                          }`}
                        />
                      </div>

                      {/* Price Field */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] uppercase tracking-widest font-sans font-bold text-neutral-400">
                          Price * (INR)
                        </label>
                        <input
                          type="text"
                          required
                          value={price}
                          onChange={(e) => setPrice(e.target.value)}
                          placeholder="E.g. 2,10,000"
                          className={`w-full focus:outline-none p-3 text-xs rounded font-sans transition-all duration-300 ${
                            isMens
                              ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                              : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                          }`}
                        />
                      </div>

                      {/* Precious Metal */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] uppercase tracking-widest font-sans font-bold text-neutral-400">
                          Precious Metal / Material
                        </label>
                        <input
                          type="text"
                          value={material}
                          onChange={(e) => setMaterial(e.target.value)}
                          placeholder="E.g. 18k White Gold"
                          className={`w-full focus:outline-none p-3 text-xs rounded font-sans transition-all duration-300 ${
                            isMens
                              ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                              : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                          }`}
                        />
                      </div>

                      {/* Gemstone Spec */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] uppercase tracking-widest font-sans font-bold text-neutral-400">
                          Gemstone Grade / Carat
                        </label>
                        <input
                          type="text"
                          value={carat}
                          onChange={(e) => setCarat(e.target.value)}
                          placeholder="E.g. 1.8ct Cushion Cut VS1"
                          className={`w-full focus:outline-none p-3 text-xs rounded font-sans transition-all duration-300 ${
                            isMens
                              ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                              : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                          }`}
                        />
                      </div>

                      {/* Category select */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] uppercase tracking-widest font-sans font-bold text-neutral-400">
                          Category Tab
                        </label>
                        <select
                          value={category}
                          onChange={(e) => setCategory(e.target.value as any)}
                          className={`w-full focus:outline-none p-3 text-xs rounded font-sans transition-all duration-300 ${
                            isMens
                              ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                              : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                          }`}
                        >
                          <option value="rings">Rings</option>
                          <option value="necklaces">Necklaces</option>
                          <option value="bracelets">Bracelets</option>
                          <option value="earrings">Earrings</option>
                        </select>
                      </div>

                      {/* Target Collection */}
                      <div className="space-y-1.5">
                        <label className="block text-[10px] uppercase tracking-widest font-sans font-bold text-neutral-400">
                          Target Collection
                        </label>
                        <select
                          value={targetCollection}
                          onChange={(e) => setTargetCollection(e.target.value as any)}
                          className={`w-full focus:outline-none p-3 text-xs rounded font-sans transition-all duration-300 ${
                            isMens
                              ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                              : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                          }`}
                        >
                          <option value="womens">For Her (Women's Collection)</option>
                          <option value="mens">For Him (Men's Collection)</option>
                        </select>
                      </div>
                    </div>

                    {/* Sizing Dimensions */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] uppercase tracking-widest font-sans font-bold text-neutral-400">
                        Dimensions & Weight
                      </label>
                      <input
                        type="text"
                        value={dimensions}
                        onChange={(e) => setDimensions(e.target.value)}
                        placeholder="E.g. Diameter: 18mm, Weight: 4.8g"
                        className={`w-full focus:outline-none p-3 text-xs rounded font-sans transition-all duration-300 ${
                          isMens
                            ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                            : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                        }`}
                      />
                    </div>

                    {/* Short Description */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] uppercase tracking-widest font-sans font-bold text-neutral-400">
                        Slogan / Brief Description (1 sentence)
                      </label>
                      <input
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="E.g. Concentric path of eternity immortalized in flawless platinum."
                        className={`w-full focus:outline-none p-3 text-xs rounded font-sans transition-all duration-300 ${
                          isMens
                            ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                            : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                        }`}
                      />
                    </div>

                    {/* Detailed narrative description */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] uppercase tracking-widest font-sans font-bold text-neutral-400">
                        Atelier Narrative Spec (Long Story)
                      </label>
                      <textarea
                        rows={2}
                        value={longDescription}
                        onChange={(e) => setLongDescription(e.target.value)}
                        placeholder="E.g. A magnificent display of celestial symmetry. Sculpted in deep warm gold, its central diamond captures and refracts light to simulate cosmic bodies in perpetual motion."
                        className={`w-full focus:outline-none p-3 text-xs rounded font-sans transition-all duration-300 ${
                          isMens
                            ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                            : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                        }`}
                      />
                    </div>

                    {/* Handcrafting Features (comma separated) */}
                    <div className="space-y-1.5">
                      <label className="block text-[10px] uppercase tracking-widest font-sans font-bold text-neutral-400">
                        Fine Handcrafting Guarantees (Comma Separated)
                      </label>
                      <input
                        type="text"
                        value={featuresInput}
                        onChange={(e) => setFeaturesInput(e.target.value)}
                        placeholder="E.g. Ethically sourced diamonds, 18k rose gold bezel, Microscopically signed"
                        className={`w-full focus:outline-none p-3 text-xs rounded font-sans transition-all duration-300 ${
                          isMens
                            ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                            : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                        }`}
                      />
                    </div>

                    {/* Item Images Section */}
                    <div className="space-y-3">
                      <label className="block text-[10px] uppercase tracking-widest font-sans font-bold text-neutral-400">
                        Item Photos (Add Multiple) *
                      </label>
                      <p className="text-[10px] text-stone-400 font-sans tracking-wide">
                        Choose multiple photos. The first photo will be set as the <strong>Primary Cover Image</strong>.
                      </p>
                      
                      {/* Current Images Grid */}
                      {imageUrls.length > 0 && (
                        <div className={`grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 rounded border ${
                          isMens ? "border-emerald-950/60 bg-[#10150e]/60" : "border-blue-950/40 bg-[#040914]/60"
                        }`}>
                          {imageUrls.map((url, idx) => (
                            <div key={idx} className="relative group aspect-square rounded border border-stone-250 overflow-hidden bg-stone-50 shadow-xs">
                              <img
                                src={url}
                                alt={`View ${idx + 1}`}
                                className="w-full h-full object-cover select-none"
                              />
                              <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1.5 z-10">
                                <button
                                  type="button"
                                  onClick={() => setImageUrls((prev) => prev.filter((_, i) => i !== idx))}
                                  className="p-1.5 bg-red-650 hover:bg-red-750 text-white rounded-full transition-colors cursor-pointer"
                                  title="Delete photo"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                              {idx === 0 ? (
                                <span className="absolute bottom-1 left-1 text-[8px] uppercase font-sans tracking-wider bg-emerald-600 text-white px-1.5 py-0.5 rounded font-bold">
                                  Cover
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    // Move to index 0 (set as Cover)
                                    setImageUrls((prev) => {
                                      const next = [...prev];
                                      const item = next.splice(idx, 1)[0];
                                      return [item, ...next];
                                    });
                                  }}
                                  className="absolute bottom-1 left-1 text-[8px] uppercase font-sans tracking-wider bg-black/75 hover:bg-black text-white px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer font-bold"
                                >
                                  Set Cover
                                </button>
                              )}
                              <span className="absolute top-1 right-1 text-[8px] bg-black/60 text-white px-1.5 py-0.5 rounded font-mono">
                                #{idx + 1}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Source Selection Toggle */}
                      <div className="flex gap-4">
                        <button
                          type="button"
                          onClick={() => {
                            setImageSource("upload");
                            setUploadError("");
                          }}
                          className={`flex-1 py-2 text-[10px] uppercase font-sans tracking-wider font-bold border transition-all rounded-sm cursor-pointer ${
                            imageSource === "upload"
                              ? isMens
                                ? "bg-slate-700 border-slate-500 text-white"
                                : "bg-[#0a0a0a] border-[#0a0a0a] text-white"
                              : isMens
                                ? "border-slate-800 text-slate-400 hover:text-white"
                                : "border-stone-200 text-stone-500 hover:text-black"
                          }`}
                        >
                          Upload Files (PNG, JPG, WEBP)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setImageSource("url");
                            setUploadError("");
                          }}
                          className={`flex-1 py-2 text-[10px] uppercase font-sans tracking-wider font-bold border transition-all rounded-sm cursor-pointer ${
                            imageSource === "url"
                              ? isMens
                                ? "bg-slate-700 border-slate-500 text-white"
                                : "bg-[#0a0a0a] border-[#0a0a0a] text-white"
                              : isMens
                                ? "border-slate-800 text-slate-400 hover:text-white"
                                : "border-stone-200 text-stone-500 hover:text-black"
                          }`}
                        >
                          Add from Image URL
                        </button>
                      </div>

                      {imageSource === "upload" ? (
                        <div className="space-y-3">
                          {/* Drag and Drop Zone */}
                          <div
                            onDragEnter={handleDrag}
                            onDragOver={handleDrag}
                            onDragLeave={handleDrag}
                            onDrop={handleDrop}
                            onClick={() => fileInputRef.current?.click()}
                            className={`border-2 border-dashed rounded p-6 text-center cursor-pointer transition-all ${
                              dragActive
                                ? isMens
                                  ? "border-white bg-[#10150e]/60"
                                  : "border-[#dfb689] bg-[#0c1320]/60"
                                : isMens
                                  ? "border-emerald-950/60 hover:border-[#dfb689] bg-[#10150e]/30"
                                  : "border-blue-950 hover:border-[#dfb689] bg-[#0c1320]"
                            }`}
                          >
                            <input
                              type="file"
                              ref={fileInputRef}
                              onChange={handleFileChange}
                              accept="image/*"
                              multiple
                              className="hidden"
                            />
                            <div className="space-y-2 py-2">
                              <Upload className={`w-8 h-8 mx-auto stroke-[1.2] ${isMens ? "text-slate-400" : "text-[#dfb689]"}`} />
                              <p className="text-xs font-sans text-stone-400 tracking-wide">
                                Drag and drop your files here, or <span className="font-bold underline">browse files</span>
                              </p>
                              <p className="text-[9px] text-stone-500 font-sans">
                                Select or drop multiple photos at once. Supports JPG, PNG, WEBP. Max 2MB per file.
                              </p>
                            </div>
                          </div>

                          {uploadError && (
                            <div className="flex items-center gap-1.5 text-red-500 text-[10px] font-sans tracking-wide">
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>{uploadError}</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-1.5">
                          <div className="flex gap-2">
                            <input
                              type="url"
                              value={urlInput}
                              onChange={(e) => setUrlInput(e.target.value)}
                              placeholder="E.g. https://images.unsplash.com/photo-..."
                              className={`flex-1 focus:outline-none p-3 text-xs rounded font-sans transition-all duration-300 ${
                                isMens
                                  ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                                  : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                              }`}
                            />
                            <button
                              type="button"
                              onClick={handleAddUrl}
                              className={`px-4 py-2 text-[10px] tracking-wider uppercase font-sans font-bold rounded-sm transition-colors cursor-pointer ${
                                isMens
                                  ? "bg-slate-700 hover:bg-white hover:text-black text-white"
                                  : "bg-[#dfb689] hover:bg-white hover:text-black text-white"
                              }`}
                            >
                              Add URL
                            </button>
                          </div>
                          {uploadError && (
                            <div className="flex items-center gap-1.5 text-red-500 text-[10px] font-sans tracking-wide">
                              <AlertCircle className="w-3.5 h-3.5" />
                              <span>{uploadError}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className={`pt-6 border-t flex gap-3 ${
                      isMens ? "border-emerald-950/60" : "border-blue-950/40"
                    }`}>
                      <button
                        type="button"
                        onClick={() => setActiveTab("list")}
                        className={`flex-1 py-3 text-xs tracking-widest uppercase font-sans font-semibold border rounded-sm cursor-pointer transition-colors ${
                          isMens
                            ? "border-emerald-950/60 text-slate-400 hover:text-white hover:bg-[#10150e]/40"
                            : "border-blue-950/40 text-slate-400 hover:text-white hover:bg-blue-950/20"
                        }`}
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className={`flex-1 py-3 text-xs tracking-widest uppercase font-sans font-bold rounded-sm cursor-pointer transition-all duration-300 flex items-center justify-center gap-1.5 ${
                          isMens
                            ? "bg-white text-black hover:bg-slate-200"
                            : "bg-[#dfb689] text-white hover:bg-white hover:text-black"
                        }`}
                      >
                        <Plus className="w-4 h-4 stroke-[2]" />
                        Publish to Showcase
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
