import React, { useState, useEffect, FormEvent } from "react";
import { motion, AnimatePresence } from "motion/react";
import { X, User, Phone, MapPin, CreditCard, QrCode, AlertCircle, Sparkles, CheckCircle2, ExternalLink, Compass, Loader2 } from "lucide-react";
import { Product } from "../types";

interface CheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  cart: Product[];
  totalPrice: number;
  onSuccess: (reservationNumber: string, shippingInfo: { name: string; phone: string; address: string; city: string; pincode: string }) => void;
  isMens: boolean;
}

export default function CheckoutModal({
  isOpen,
  onClose,
  cart,
  totalPrice,
  onSuccess,
  isMens,
}: CheckoutModalProps) {
  const [step, setStep] = useState<"details" | "payment">("details");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [pincode, setPincode] = useState("");
  
  const [errors, setErrors] = useState<{ name?: string; phone?: string; address?: string; city?: string; pincode?: string }>({});
  const [reservationId, setReservationId] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [locationError, setLocationError] = useState("");

  const handleGetCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }

    setIsLocating(true);
    setLocationError("");

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json&addressdetails=1`,
            {
              headers: {
                "Accept-Language": "en"
              }
            }
          );
          if (!response.ok) {
            throw new Error("Failed to resolve physical address.");
          }
          const data = await response.json();
          if (data && data.address) {
            const addrObj = data.address;
            const fetchedCity = addrObj.city || addrObj.town || addrObj.village || addrObj.suburb || "";
            const fetchedPostcode = addrObj.postcode || "";
            setCity(fetchedCity);
            setPincode(fetchedPostcode);
          }
          if (data && data.display_name) {
            setAddress(data.display_name);
          } else {
            setAddress(`Latitude: ${latitude.toFixed(6)}, Longitude: ${longitude.toFixed(6)}`);
          }
        } catch (error) {
          console.error("Error reverse geocoding location:", error);
          setAddress(`Coordinates: ${latitude.toFixed(6)}, ${longitude.toFixed(6)}`);
        } finally {
          setIsLocating(false);
        }
      },
      (error) => {
        console.error("Error getting geolocation:", error);
        let errorMsg = "Unable to retrieve your location.";
        if (error.code === error.PERMISSION_DENIED) {
          errorMsg = "Location access denied. Please verify your browser/app permissions.";
        } else if (error.code === error.POSITION_UNAVAILABLE) {
          errorMsg = "Position is unavailable.";
        } else if (error.code === error.TIMEOUT) {
          errorMsg = "Location request timed out.";
        }
        setLocationError(errorMsg);
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  };

  // Reset steps on open
  useEffect(() => {
    if (isOpen) {
      setStep("details");
      setErrors({});
      setName("");
      setPhone("");
      setAddress("");
      setCity("");
      setPincode("");
      // Generate temporary reservation code for the payment description
      const prefix = isMens ? "GE" : "GG";
      const randomHex = Math.floor(100000 + Math.random() * 900000).toString();
      setReservationId(`${prefix}-${randomHex}`);
    }
  }, [isOpen, isMens]);

  if (!isOpen) return null;

  // Enforce validation for Customer Details
  const handleValidateDetails = (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors: { name?: string; phone?: string; address?: string; city?: string; pincode?: string } = {};

    if (!name.trim()) {
      newErrors.name = "Full name is required for customized engraving registry.";
    }
    if (!phone.trim()) {
      newErrors.phone = "Contact phone number is required for white-glove security delivery coordination.";
    } else if (!/^[0-9+\s-]{8,15}$/.test(phone.trim())) {
      newErrors.phone = "Please enter a valid phone number.";
    }
    if (!address.trim()) {
      newErrors.address = "Sovereign delivery address is required.";
    }
    if (!city.trim()) {
      newErrors.city = "City is required for delivery routing.";
    }
    if (!pincode.trim()) {
      newErrors.pincode = "Postal pincode is required for secure courier registry.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setErrors({});
    setStep("payment");
  };

  // UPI configuration
  const upiId = "poptanisimi2@okaxis";
  const payeeName = "Simi poptani";
  const formattedAmount = totalPrice.toFixed(2);
  const note = `Atelier Order ${reservationId}`;

  // UPI deep link for direct payment on mobile devices
  const upiDeepLink = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${formattedAmount}&cu=INR&tn=${encodeURIComponent(note)}`;

  // Dynamic QR Code pointing to the pre-filled UPI link
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiDeepLink)}`;

  const handleCompleteOrder = () => {
    onSuccess(reservationId, { name, phone, address, city, pincode });
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop overlay */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.6 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0a0a0a]/90 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          className={`relative max-w-lg w-full border p-6 sm:p-8 rounded-sm shadow-2xl z-10 transition-colors duration-700 max-h-[90vh] overflow-y-auto ${
            isMens
              ? "verde-alpi-marble border-emerald-950/60 text-white"
              : "midnight-blue-marble border-blue-900/30 text-white"
          }`}
          id="checkout-portal"
        >
          {/* Header */}
          <div className="flex justify-between items-start border-b pb-4 mb-5 border-stone-200/15">
            <div>
              <span className={`text-[9px] uppercase tracking-[0.3em] font-sans font-bold block ${
                isMens ? "text-slate-400" : "text-[#dfb689]"
              }`}>
                Atelier Checkout Portal
              </span>
              <h3 className="font-serif text-xl font-bold uppercase tracking-wider text-white">
                {step === "details" ? "Secure Delivery Details" : "Online Payment Clearing"}
              </h3>
            </div>
            <button
              onClick={onClose}
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                isMens ? "hover:bg-slate-800 text-slate-400 hover:text-white" : "hover:bg-blue-950/20 text-stone-400 hover:text-white"
              }`}
              aria-label="Close checkout"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Stepper indicator */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <span className={`h-1.5 rounded-full transition-all duration-300 ${
              step === "details" ? "w-8 bg-[#dfb689]" : "w-2 bg-stone-300"
            }`} />
            <span className={`h-1.5 rounded-full transition-all duration-300 ${
              step === "payment" ? "w-8 bg-[#dfb689]" : "w-2 bg-stone-300"
            }`} />
          </div>

          {step === "details" ? (
            /* STEP 1: CUSTOMER INFORMATION FORM */
            <form onSubmit={handleValidateDetails} className="space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-sans font-bold block opacity-80">
                  Full Name *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40">
                    <User className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="E.g. Maharani Simi"
                    className={`w-full focus:outline-none pl-10 pr-4 py-3 text-xs rounded font-sans transition-all duration-300 ${
                      isMens
                        ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                        : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                    }`}
                  />
                </div>
                {errors.name && (
                  <p className="text-red-500 text-[10px] flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.name}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="text-[10px] uppercase tracking-widest font-sans font-bold block opacity-80">
                  Phone Number (For Delivery Coordination) *
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40">
                    <Phone className="w-4 h-4" />
                  </span>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="E.g. +91 98765 43210"
                    className={`w-full focus:outline-none pl-10 pr-4 py-3 text-xs rounded font-sans transition-all duration-300 ${
                      isMens
                        ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                        : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                    }`}
                  />
                </div>
                {errors.phone && (
                  <p className="text-red-500 text-[10px] flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.phone}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] uppercase tracking-widest font-sans font-bold block opacity-80">
                    Luxury Delivery Shipping Address *
                  </label>
                  <button
                    type="button"
                    onClick={handleGetCurrentLocation}
                    disabled={isLocating}
                    className={`text-[9px] uppercase tracking-widest font-sans font-bold flex items-center gap-1.5 px-2 py-1 rounded transition-all duration-300 cursor-pointer ${
                      isLocating 
                        ? "animate-pulse opacity-75"
                        : ""
                    } ${
                      isMens 
                        ? "text-[#dfb689] hover:bg-slate-800/80 hover:text-white"
                        : "text-[#dfb689] hover:bg-blue-950/20 hover:text-white"
                    }`}
                  >
                    {isLocating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#dfb689]" />
                    ) : (
                      <Compass className="w-3.5 h-3.5 text-[#dfb689]" />
                    )}
                    {isLocating ? "Locating..." : "Use Current Location"}
                  </button>
                </div>
                <div className="relative">
                  <span className="absolute left-3 top-3 opacity-40">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={3}
                    placeholder="Enter your complete home, suite or bank vault physical address for secure insured transport..."
                    className={`w-full focus:outline-none pl-10 pr-4 py-3 text-xs rounded font-sans transition-all duration-300 resize-none ${
                      isMens
                        ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                        : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                    }`}
                  />
                </div>
                
                {/* House / Flat / Building No. Warning Notice */}
                <div className={`p-2.5 rounded border text-[10.5px] leading-relaxed font-sans flex items-start gap-2 ${
                  isMens 
                    ? "bg-[#dfb689]/5 border-emerald-950/40 text-[#dfb689]" 
                    : "bg-[#dfb689]/5 border-blue-950/20 text-[#dfb689]"
                }`}>
                  <AlertCircle className="w-4 h-4 flex-shrink-0 text-[#dfb689] mt-0.5" />
                  <span>
                    <strong>Delivery Notice:</strong> Please ensure your address includes your precise <strong>house number, flat/apartment number, building/estate name</strong>, or block.
                  </span>
                </div>

                {locationError && (
                  <p className="text-amber-500 text-[10px] flex items-center gap-1 mt-1 font-sans">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-500" /> {locationError}
                  </p>
                )}
                {errors.address && (
                  <p className="text-red-500 text-[10px] flex items-center gap-1 mt-1">
                    <AlertCircle className="w-3.5 h-3.5" /> {errors.address}
                  </p>
                )}
              </div>

              {/* City and Pin Code Row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-sans font-bold block opacity-80">
                    City *
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="E.g. Mumbai"
                    className={`w-full focus:outline-none px-4 py-3 text-xs rounded font-sans transition-all duration-300 ${
                      isMens
                        ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                        : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                    }`}
                  />
                  {errors.city && (
                    <p className="text-red-500 text-[10px] flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {errors.city}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase tracking-widest font-sans font-bold block opacity-80">
                    Pin Code *
                  </label>
                  <input
                    type="text"
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="E.g. 400001"
                    className={`w-full focus:outline-none px-4 py-3 text-xs rounded font-sans transition-all duration-300 ${
                      isMens
                        ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                        : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                    }`}
                  />
                  {errors.pincode && (
                    <p className="text-red-500 text-[10px] flex items-center gap-1 mt-1">
                      <AlertCircle className="w-3.5 h-3.5" /> {errors.pincode}
                    </p>
                  )}
                </div>
              </div>

              {/* Order summary block */}
              <div className={`p-4 rounded border text-xs space-y-1.5 ${
                isMens ? "bg-[#10150e]/85 border-emerald-950/40" : "bg-[#040914]/85 border-blue-950/40"
              }`}>
                <p className="font-bold uppercase tracking-wider text-[9px] opacity-70">Sovereign Pieces Selected</p>
                {cart.map((item, idx) => (
                  <div key={idx} className="flex justify-between font-serif">
                    <span className="truncate max-w-[70%]">{item.name} ({item.carat})</span>
                    <span>{item.price}</span>
                  </div>
                ))}
                <div className="border-t pt-2 mt-2 flex justify-between font-bold text-sm">
                  <span>Grand Luxury Total:</span>
                  <span className="text-white">
                    ₹{totalPrice.toLocaleString("en-IN")} INR
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className={`w-full py-3.5 text-xs tracking-widest font-sans font-bold uppercase transition-colors rounded-sm cursor-pointer ${
                  isMens
                    ? "bg-slate-700 hover:bg-white hover:text-black text-white"
                    : "bg-[#dfb689] hover:bg-white hover:text-black text-white"
                }`}
              >
                Proceed to Payment Selection
              </button>
            </form>
          ) : (
            /* STEP 2: PAYMENT SECTION */
            <div className="space-y-6">
              {/* Payment Exclusive Warning */}
              <div className={`p-4 rounded border flex gap-3 text-xs leading-relaxed ${
                isMens ? "bg-emerald-950/20 border-emerald-900/30 text-slate-300" : "bg-blue-950/20 border-blue-900/20 text-slate-300"
              }`}>
                <CreditCard className="w-5 h-5 flex-shrink-0 text-[#dfb689]" />
                <div>
                  <p className="font-bold uppercase tracking-wide text-[10px]">Exclusive Payment Option Available</p>
                  <p className="text-[10.5px] opacity-90 mt-0.5">
                    We exclusively support secured instantaneous online payments via <strong>BHIM UPI QR or Direct UPI Address</strong> to seal your reservation instantly.
                  </p>
                </div>
              </div>

              {/* UPI ID & Amount Display */}
              <div className="text-center space-y-2">
                <span className="text-[10px] uppercase tracking-widest text-stone-400 font-sans font-bold block">
                  AMOUNT TO CLEAR
                </span>
                <h4 className="text-3xl font-serif font-bold text-[#dfb689]">
                  ₹{totalPrice.toLocaleString("en-IN")}
                </h4>
                <div className={`inline-block px-3 py-1.5 rounded font-mono text-[10.5px] border ${
                  isMens ? "bg-[#10150e]/85 border-emerald-950/40 text-slate-300" : "bg-[#040914]/85 border-blue-950/40 text-slate-300"
                }`}>
                  Payee UPI: <span className="font-bold text-[#dfb689] select-all">{upiId}</span>
                </div>
              </div>

              {/* QR Code and Instructions */}
              <div className="flex flex-col items-center space-y-4">
                <div className="p-3 bg-white rounded shadow-md border border-stone-200 inline-block">
                  <img
                    src={qrCodeUrl}
                    alt="UPI Payment QR Code"
                    className="w-52 h-52 object-contain"
                  />
                </div>
                <div className="text-center space-y-1 max-w-sm">
                  <p className="text-[10.5px] font-sans font-bold flex items-center justify-center gap-1.5">
                    <QrCode className="w-4 h-4 text-[#dfb689]" /> Scan to pay with any UPI App
                  </p>
                  <p className="text-[9.5px] text-stone-400">
                    Open GPay, PhonePe, Paytm, or BHIM and scan this QR code. The exact amount of <strong>₹{totalPrice.toLocaleString("en-IN")}</strong> will automatically populate in your app.
                  </p>
                </div>
              </div>

              {/* Direct Deep link for Mobile Buyers */}
              <div className="block sm:hidden">
                <a
                  href={upiDeepLink}
                  className={`w-full py-3.5 text-xs tracking-widest font-sans font-bold uppercase transition-all duration-300 flex items-center justify-center gap-2 rounded-sm cursor-pointer text-center ${
                    isMens
                      ? "bg-slate-700 text-white hover:bg-white hover:text-black"
                      : "bg-[#dfb689] text-white hover:bg-white hover:text-black"
                  }`}
                >
                  Click to Pay via UPI App
                  <ExternalLink className="w-4 h-4" />
                </a>
                <p className="text-[8.5px] text-center text-stone-400 mt-1.5">
                  Tapping this button will automatically launch your preferred UPI application with the amount filled.
                </p>
              </div>

              {/* Actions */}
              <div className="pt-4 border-t border-stone-200/15 flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep("details")}
                  className={`flex-1 py-3 text-xs tracking-widest uppercase font-sans font-bold rounded-sm border transition-colors cursor-pointer ${
                    isMens
                      ? "border-slate-800 text-slate-400 hover:text-white"
                      : "border-blue-950/40 text-slate-400 hover:text-white"
                  }`}
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleCompleteOrder}
                  className={`flex-[2] py-3 text-xs tracking-widest uppercase font-sans font-bold rounded-sm transition-colors cursor-pointer flex items-center justify-center gap-2 ${
                    isMens
                      ? "bg-emerald-650 hover:bg-emerald-750 text-white"
                      : "bg-[#dfb689] hover:bg-white hover:text-black text-white"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" /> Paid, Confirm Order
                </button>
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
