import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  X, Lock, Shield, Eye, Copy, Trash2, Search, MapPin, 
  Phone, Clock, Package, CheckCircle2, ShoppingBag, 
  ExternalLink, Check, AlertCircle, RefreshCw, FileText, Printer,
  TrendingUp, Activity
} from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { Product } from "../types";

interface Order {
  id: string; // Order No. / Reservation ID
  name: string;
  phone: string;
  address: string;
  city: string;
  pincode: string;
  items: Product[];
  totalPrice: number;
  date: string;
}

interface AdminPortalModalProps {
  isOpen: boolean;
  onClose: () => void;
  isMens: boolean;
}

export default function AdminPortalModal({ isOpen, onClose, isMens }: AdminPortalModalProps) {
  // Login credentials state
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loginError, setLoginError] = useState("");

  // Orders and dashboard states
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [viewNoteOrder, setViewNoteOrder] = useState<Order | null>(null);
  const [isCopiedNote, setIsCopiedNote] = useState(false);

  // Calculate analytics metrics
  const totalRevenue = orders.reduce((sum, order) => sum + (order.totalPrice || 0), 0);
  const totalOrders = orders.length;
  const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

  // Group orders by day
  const getChartData = () => {
    const dailyTotals: { [key: string]: number } = {};
    
    // Sort orders by date ascending
    const sortedOrders = [...orders].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    sortedOrders.forEach((order) => {
      try {
        const dateObj = new Date(order.date);
        if (isNaN(dateObj.getTime())) return;
        
        // Format as MM/DD
        const formattedDate = dateObj.toLocaleDateString(undefined, {
          month: "2-digit",
          day: "2-digit",
        });
        
        dailyTotals[formattedDate] = (dailyTotals[formattedDate] || 0) + order.totalPrice;
      } catch (e) {
        console.error("Error parsing order date:", e);
      }
    });

    return Object.entries(dailyTotals).map(([date, total]) => ({
      date,
      total,
    }));
  };

  const chartData = getChartData();

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className={`p-3 border rounded text-xs shadow-xl font-sans ${
          isMens 
            ? "bg-[#161a21] border-slate-800 text-white" 
            : "bg-white border-stone-200/60 text-[#0a0a0a]"
        }`}>
          <p className="font-semibold text-[10px] uppercase tracking-wider opacity-60 mb-1">{payload[0].payload.date}</p>
          <p className="font-bold text-[#dfb689] font-serif text-sm">
            INR {payload[0].value.toLocaleString()}
          </p>
        </div>
      );
    }
    return null;
  };

  // Load orders from backend
  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/orders");
      if (res.ok) {
        const data = await res.json();
        setOrders(data);
      }
    } catch (err) {
      console.error("Failed to load orders:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && isAuthenticated) {
      fetchOrders();
    }
  }, [isOpen, isAuthenticated]);

  // Confirm Dialog State
  const [confirmDialog, setConfirmDialog] = useState<{
    isOpen: boolean;
    type: "fulfill" | "cancel";
    orderId: string;
    message: string;
  }>({
    isOpen: false,
    type: "fulfill",
    orderId: "",
    message: "",
  });

  if (!isOpen) return null;

  // Handle Login submission
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === "Simi11.11" && password === "simipops") {
      setIsAuthenticated(true);
      setLoginError("");
      fetchOrders();
    } else {
      setLoginError("Invalid Simi Admin Credentials.");
    }
  };

  // Delete/Complete an order (Fulfill & Dispatch)
  const handleDeleteOrder = (orderId: string) => {
    setConfirmDialog({
      isOpen: true,
      type: "fulfill",
      orderId,
      message: "Are you sure you want to mark this order as dispatched & fulfilled? This will remove it from the active list.",
    });
  };

  // Cancel/Delete order (for unpaid or other issues)
  const handleCancelOrder = (orderId: string) => {
    setConfirmDialog({
      isOpen: true,
      type: "cancel",
      orderId,
      message: "Are you sure you want to CANCEL and DELETE this order? (Use this option if unpaid, incorrect, or there is an issue). This action is irreversible.",
    });
  };

  const handleConfirmAction = async () => {
    const { type, orderId } = confirmDialog;
    setConfirmDialog((prev) => ({ ...prev, isOpen: false }));
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
        if (selectedOrder?.id === orderId) {
          setSelectedOrder(null);
        }
      }
    } catch (err) {
      console.error(`Failed to ${type} order:`, err);
    }
  };

  // Copy full shipping details helper
  const handleCopyShipping = (order: Order) => {
    const text = `
ORDER NO: ${order.id}
CUSTOMER: ${order.name}
PHONE: ${order.phone}
ADDRESS: ${order.address}
CITY: ${order.city}
PINCODE: ${order.pincode}
TOTAL AMOUNT: INR ${order.totalPrice.toLocaleString()}
    `.trim();

    navigator.clipboard.writeText(text);
    setCopiedId(order.id);
    setTimeout(() => setCopiedId(null), 2500);
  };

  // Filter orders by search
  const filteredOrders = orders.filter((order) => {
    const query = searchQuery.toLowerCase();
    return (
      order.name.toLowerCase().includes(query) ||
      order.id.toLowerCase().includes(query) ||
      order.city.toLowerCase().includes(query) ||
      order.pincode.toLowerCase().includes(query) ||
      order.address.toLowerCase().includes(query)
    );
  });

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.7 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-[#0a0a0a]/95 backdrop-blur-md"
        />

        {/* Modal Outer Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 15 }}
          className={`relative max-w-6xl w-full border rounded-sm shadow-2xl z-10 overflow-hidden ${
            isMens 
              ? "verde-alpi-marble border-emerald-950/60 text-white" 
              : "midnight-blue-marble border-blue-900/30 text-white"
          }`}
        >
          {/* Header Banner */}
          <div className={`p-6 border-b flex justify-between items-center ${
            isMens ? "bg-[#10150e]/90 border-emerald-950/50" : "bg-[#040914]/90 border-blue-950/40"
          }`}>
            <div className="flex items-center gap-3">
              <span className={`p-2 rounded-full ${isMens ? "bg-[#10150e]/60 text-[#dfb689]" : "bg-blue-950/20 text-[#dfb689]"}`}>
                <Shield className="w-5 h-5" />
              </span>
              <div>
                <h2 className="font-serif text-xl font-bold uppercase tracking-widest text-white">
                  Simi's Private Digital Forge
                </h2>
                <p className="text-[9px] uppercase tracking-[0.3em] font-sans opacity-60 text-stone-400">
                  Secure Customer Order Ledger
                </p>
              </div>
            </div>

            <button
              onClick={onClose}
              className={`p-2 rounded-full transition-colors cursor-pointer ${
                isMens ? "hover:bg-[#10150e]/60 text-slate-400" : "hover:bg-blue-950/20 text-stone-450"
              }`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Core Body */}
          <div className="h-[75vh] max-h-[600px] overflow-hidden flex flex-col">
            {!isAuthenticated ? (
              /* SECURE LOGIN SCREEN */
              <div className="flex-1 flex items-center justify-center p-8">
                <form 
                  onSubmit={handleLogin}
                  className={`max-w-md w-full p-8 rounded border shadow-xl ${
                    isMens ? "bg-[#10150e]/95 border-emerald-950/60" : "bg-[#040914]/95 border-blue-950/40"
                  } space-y-6`}
                >
                  <div className="text-center space-y-2">
                    <div className="inline-flex items-center justify-center p-4 rounded-full bg-[#dfb689]/10 text-[#dfb689] mb-2">
                      <Lock className="w-8 h-8" />
                    </div>
                    <h3 className="font-serif text-lg font-bold uppercase tracking-wider text-white">
                      Atelier Authentication Required
                    </h3>
                    <p className="text-xs opacity-75 leading-relaxed max-w-xs mx-auto text-stone-400">
                      Access to Simi's orders repository is strictly encrypted. Please log in below.
                    </p>
                  </div>

                  {loginError && (
                    <div className="p-3 bg-red-500/10 border border-red-500/30 rounded text-red-500 text-xs flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      <span>{loginError}</span>
                    </div>
                  )}

                  <div className="space-y-4 text-left">
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase tracking-widest font-sans font-bold opacity-80 block text-stone-400">
                        Administrator ID *
                      </label>
                      <input
                        type="text"
                        required
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="Enter Username"
                        className={`w-full focus:outline-none px-4 py-3 text-xs rounded font-sans transition-all duration-300 ${
                          isMens
                            ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-slate-100"
                            : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                        }`}
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] uppercase tracking-widest font-sans font-bold opacity-80 block text-stone-400">
                        Administrator Password *
                      </label>
                      <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Enter Password"
                        className={`w-full focus:outline-none px-4 py-3 text-xs rounded font-sans transition-all duration-300 ${
                          isMens
                            ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-white"
                            : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                        }`}
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    className={`w-full py-3.5 text-[10px] tracking-[0.25em] font-sans font-bold uppercase rounded-sm transition-all duration-500 cursor-pointer shadow-lg ${
                      isMens 
                        ? "bg-[#dfb689] text-black hover:bg-[#c99f70]" 
                        : "bg-[#dfb689] text-white hover:bg-white hover:text-black"
                    }`}
                  >
                    Authorize Access
                  </button>
                </form>
              </div>
            ) : (
              /* ORDERS CONTENT DASHBOARD */
              <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden">
                
                {/* Left Panel: Orders List & Filters */}
                <div className={`w-full md:w-5/12 flex flex-col h-full border-r ${
                  isMens ? "border-emerald-950/40 bg-[#10150e]/90" : "border-blue-950/40 bg-[#040914]/90"
                }`}>
                  {/* Search Bar / Refresh */}
                  <div className={`p-4 flex gap-2 border-b ${
                    isMens ? "border-emerald-950/40 bg-[#10150e]/85" : "border-blue-950/40 bg-[#040914]/85"
                  }`}>
                    <div className="relative flex-1">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 opacity-50" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by name, city, code..."
                        className={`w-full focus:outline-none pl-9 pr-4 py-2 text-xs rounded transition-all duration-300 ${
                          isMens
                            ? "bg-[#10150e]/95 border border-emerald-950/60 focus:border-[#dfb689] text-white"
                            : "bg-[#040914]/95 border border-blue-950/60 focus:border-[#dfb689] text-white"
                        }`}
                      />
                    </div>
                    <button
                      onClick={fetchOrders}
                      disabled={isLoading}
                      className={`p-2 rounded border cursor-pointer flex-shrink-0 transition-all ${
                        isMens 
                          ? "border-emerald-950/60 hover:bg-emerald-950/40 text-slate-300" 
                          : "border-blue-950/40 hover:bg-blue-950/20 text-stone-400"
                      }`}
                      title="Refresh orders ledger"
                    >
                      <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
                    </button>
                  </div>

                  {/* Orders Listing Scroll */}
                  <div className="flex-1 overflow-y-auto divide-y divide-stone-200/40 divide-slate-800/40">
                    {filteredOrders.length === 0 ? (
                      <div className="p-8 text-center space-y-2 opacity-60">
                        <ShoppingBag className="w-10 h-10 mx-auto opacity-30 stroke-[1.5]" />
                        <p className="text-xs font-serif italic">No purchase orders found.</p>
                      </div>
                    ) : (
                      filteredOrders.map((order) => {
                        const isSelected = selectedOrder?.id === order.id;
                        return (
                          <div
                            key={order.id}
                            onClick={() => setSelectedOrder(order)}
                            className={`p-4 text-left cursor-pointer transition-all duration-300 relative overflow-hidden ${
                              isSelected
                                ? isMens 
                                  ? "bg-[#1b212b]/80 border-l-2 border-[#dfb689]" 
                                  : "bg-[#0c1320] border-l-2 border-[#dfb689]"
                                : isMens 
                                  ? "hover:bg-slate-900/50" 
                                  : "hover:bg-[#0c121c]/45"
                            }`}
                          >
                            <div className="flex justify-between items-start">
                              <span className="font-serif text-xs font-bold tracking-wider uppercase block truncate max-w-[65%]">
                                {order.name}
                              </span>
                              <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${
                                isMens ? "bg-slate-800 text-[#dfb689]" : "bg-[#dfb689]/10 text-[#dfb689]"
                              }`}>
                                {order.id}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 text-[11px] opacity-75 mt-1">
                              <MapPin className="w-3.5 h-3.5 flex-shrink-0 text-[#dfb689]" />
                              <span className="truncate">{order.city} ({order.pincode})</span>
                            </div>

                            <div className="flex justify-between items-center mt-3 text-[10px] opacity-60 font-mono">
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {new Date(order.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
                              </span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setViewNoteOrder(order);
                                  }}
                                  className={`px-1.5 py-0.5 rounded transition-colors flex items-center gap-1 text-[8px] uppercase tracking-wider font-sans font-bold ${
                                    isMens ? "text-[#dfb689] hover:bg-slate-800" : "text-[#dfb689] hover:bg-stone-200/50"
                                  }`}
                                  title="View hand-lettered consignment note"
                                >
                                  <FileText className="w-3 h-3" /> Note
                                </button>
                                <span className="font-serif font-semibold text-[#dfb689]">
                                  INR {order.totalPrice.toLocaleString()}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>

                {/* Right Panel: Selected Order Comprehensive Details */}
                <div className={`flex-1 flex flex-col h-full overflow-y-auto ${
                  isMens ? "bg-[#10150e]/60" : "bg-[#0c121c]"
                }`}>
                  {selectedOrder ? (
                    <div className="p-6 space-y-6 text-left">
                      {/* Top Action Ribbon */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4 border-dashed border-stone-200 border-slate-800">
                        <div>
                          <p className="text-[9px] uppercase tracking-widest opacity-60">Active Ledger Reference</p>
                          <h3 className="font-serif text-lg font-bold text-[#dfb689]">{selectedOrder.id}</h3>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setSelectedOrder(null)}
                            className={`px-3 py-1.5 text-[10px] tracking-wider font-sans font-bold uppercase rounded border transition-all cursor-pointer flex items-center gap-1.5 ${
                              isMens 
                                ? "border-slate-800 bg-slate-900 hover:bg-slate-800 text-slate-300" 
                                : "border-stone-200 bg-stone-50 hover:bg-stone-100 text-stone-750"
                            }`}
                            title="Go back to performance metrics and charts"
                          >
                            <TrendingUp className="w-3.5 h-3.5 text-[#dfb689]" /> Dashboard
                          </button>

                          <button
                            type="button"
                            onClick={() => setViewNoteOrder(selectedOrder)}
                            className={`px-3 py-1.5 text-[10px] tracking-wider font-sans font-bold uppercase rounded border transition-all cursor-pointer flex items-center gap-1.5 ${
                              isMens 
                                ? "border-slate-800 bg-[#dfb689]/10 text-[#dfb689] hover:bg-[#dfb689]/20" 
                                : "border-[#dfb689]/30 bg-[#dfb689]/10 text-stone-950 hover:bg-[#dfb689]/20"
                            }`}
                          >
                            <FileText className="w-3.5 h-3.5 text-[#dfb689]" /> View Order Note
                          </button>

                          <button
                            onClick={() => handleCopyShipping(selectedOrder)}
                            className={`px-3 py-1.5 text-[10px] tracking-wider font-sans font-bold uppercase rounded border transition-all cursor-pointer flex items-center gap-1.5 ${
                              copiedId === selectedOrder.id
                                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500"
                                : isMens 
                                  ? "border-slate-800 hover:bg-slate-800 text-white" 
                                  : "border-stone-200 hover:bg-stone-100 text-[#0a0a0a]"
                            }`}
                          >
                            {copiedId === selectedOrder.id ? (
                              <>
                                <Check className="w-3.5 h-3.5" /> Label Copied
                              </>
                            ) : (
                              <>
                                <Copy className="w-3.5 h-3.5" /> Copy Label
                              </>
                            )}
                          </button>

                          {/* Fulfill & Dispatch Order Button */}
                          <button
                            onClick={() => handleDeleteOrder(selectedOrder.id)}
                            className={`px-3 py-1.5 text-[10px] tracking-wider font-sans font-bold uppercase rounded transition-all cursor-pointer flex items-center gap-1.5 ${
                              isMens
                                ? "bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400"
                                : "bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-800"
                            }`}
                            title="Mark order as paid and shipped"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" /> Fulfill & Dispatch
                          </button>

                          {/* Cancel / Unpaid / Issue Button */}
                          <button
                            onClick={() => handleCancelOrder(selectedOrder.id)}
                            className={`px-3 py-1.5 text-[10px] tracking-wider font-sans font-bold uppercase rounded transition-all cursor-pointer flex items-center gap-1.5 ${
                              isMens
                                ? "bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400"
                                : "bg-red-50 hover:bg-red-100 border border-red-200 text-red-700"
                            }`}
                            title="Cancel order due to unpaid status or other issues"
                          >
                            <AlertCircle className="w-3.5 h-3.5" /> Cancel (Unpaid/Issue)
                          </button>
                        </div>
                      </div>

                       {/* Customer Details Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-white">
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase tracking-widest opacity-60 block text-stone-400">Full Name</span>
                          <p className="font-serif text-sm font-bold text-white">{selectedOrder.name}</p>
                        </div>
                        
                        <div className="space-y-1">
                          <span className="text-[9px] uppercase tracking-widest opacity-60 block text-stone-400">Contact Phone</span>
                          <p className="font-sans text-xs font-semibold flex items-center gap-1.5 text-white">
                            <Phone className="w-3.5 h-3.5 text-[#dfb689]" />
                            {selectedOrder.phone}
                          </p>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[9px] uppercase tracking-widest opacity-60 block text-stone-400">Destination City</span>
                          <p className="font-sans text-xs font-semibold text-white">{selectedOrder.city}</p>
                        </div>

                        <div className="space-y-1">
                          <span className="text-[9px] uppercase tracking-widest opacity-60 block text-stone-400">Destination Pin Code</span>
                          <p className="font-mono text-xs font-bold tracking-wider text-white">{selectedOrder.pincode}</p>
                        </div>

                        <div className="col-span-1 md:col-span-2 space-y-1">
                          <span className="text-[9px] uppercase tracking-widest opacity-60 block text-stone-400">Sovereign Shipping Address</span>
                          <div className={`p-3 rounded text-xs leading-relaxed font-sans ${
                            isMens ? "bg-[#10150e]/95 border border-emerald-950/60 text-white" : "bg-[#0c1320] border border-blue-950 text-white"
                          }`}>
                            {selectedOrder.address}
                          </div>
                        </div>
                      </div>

                       {/* Items Purchased */}
                      <div className="space-y-3 text-white">
                        <h4 className="text-[9px] uppercase tracking-widest font-sans font-bold opacity-75 border-b pb-1 text-stone-400">
                          Consigned Artistry Items
                        </h4>

                        <div className="space-y-3">
                          {selectedOrder.items.map((item, idx) => (
                            <div 
                              key={idx}
                              className={`p-3 rounded flex gap-4 items-center ${
                                isMens ? "bg-[#10150e]/70" : "bg-[#0c1320]"
                              }`}
                            >
                              <div className="w-12 h-12 rounded overflow-hidden flex-shrink-0 border border-stone-200/50">
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  referrerPolicy="no-referrer"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="font-serif text-xs font-bold truncate">{item.name}</p>
                                <p className="text-[10px] opacity-60">{item.carat} • {item.material}</p>
                              </div>
                              <span className="font-serif text-xs font-bold text-[#dfb689]">
                                {item.price}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                       {/* Order Value & Registry Summary */}
                      <div className={`p-4 rounded border flex justify-between items-center ${
                        isMens ? "bg-[#10150e]/95 border-emerald-950/60 text-white" : "bg-[#0b1019] border-blue-950/40 text-white"
                      }`}>
                        <div className="text-left">
                          <p className="text-[8px] uppercase tracking-widest opacity-60 text-stone-400">Total Assured Premium</p>
                          <p className="font-serif text-base font-bold text-[#dfb689]">
                            INR {selectedOrder.totalPrice.toLocaleString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-[8px] uppercase tracking-widest opacity-60 text-stone-400">Registry Date</p>
                          <p className="font-sans text-xs font-medium text-white">
                            {new Date(selectedOrder.date).toLocaleString()}
                          </p>
                        </div>
                      </div>

                    </div>
                  ) : (
                    <div className="p-6 space-y-6 text-left flex-1 flex flex-col justify-between min-h-[450px]">
                      {/* Dashboard Title & Overview */}
                      <div className="space-y-4">
                        <div className="flex justify-between items-center border-b pb-4 border-dashed border-stone-200 border-slate-800">
                          <div>
                            <p className="text-[9px] uppercase tracking-widest opacity-60">Atelier Performance Metrics</p>
                            <h3 className="font-serif text-lg font-bold text-[#dfb689]">Boutique Dashboard</h3>
                          </div>
                          <span className={`text-[9px] uppercase tracking-widest font-sans font-bold flex items-center gap-1.5 px-2.5 py-1 rounded ${
                            isMens ? "bg-slate-800 text-[#dfb689]" : "bg-[#dfb689]/10 text-[#dfb689]"
                          }`}>
                            <Activity className="w-3.5 h-3.5 animate-pulse" /> Live Ledger
                          </span>
                        </div>

                         {/* Bento KPI Metrics */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className={`p-4 rounded border ${
                            isMens ? "bg-[#10150e]/95 border-emerald-950/60 text-white" : "bg-[#0c1320] border-blue-950/40 text-white"
                          } text-left space-y-1`}>
                            <span className="text-[8px] uppercase tracking-widest opacity-60 block text-stone-400">Total Revenue</span>
                            <p className="font-serif text-sm sm:text-base font-bold text-[#dfb689] truncate">INR {totalRevenue.toLocaleString()}</p>
                            <span className="text-[9px] opacity-40 font-sans block text-stone-500">All confirmed payments</span>
                          </div>

                          <div className={`p-4 rounded border ${
                            isMens ? "bg-[#10150e]/95 border-emerald-950/60 text-white" : "bg-[#0c1320] border-blue-950/40 text-white"
                          } text-left space-y-1`}>
                            <span className="text-[8px] uppercase tracking-widest opacity-60 block text-stone-400">Total Bookings</span>
                            <p className="font-serif text-sm sm:text-base font-bold text-[#dfb689]">{totalOrders} Orders</p>
                            <span className="text-[9px] opacity-40 font-sans block text-stone-500">Active client files</span>
                          </div>

                          <div className={`p-4 rounded border ${
                            isMens ? "bg-[#10150e]/95 border-emerald-950/60 text-white" : "bg-[#0c1320] border-blue-950/40 text-white"
                          } text-left space-y-1`}>
                            <span className="text-[8px] uppercase tracking-widest opacity-60 block text-stone-400">Avg. Ticket Size</span>
                            <p className="font-serif text-sm sm:text-base font-bold text-[#dfb689] truncate">INR {Math.round(avgOrderValue).toLocaleString()}</p>
                            <span className="text-[9px] opacity-40 font-sans block text-stone-500">Premium order size</span>
                          </div>
                        </div>
                      </div>

                      {/* Daily Performance Bar Chart */}
                      <div className="flex-1 min-h-[180px] flex flex-col justify-end space-y-2 pt-2">
                        <div>
                          <h4 className="text-[9px] uppercase tracking-widest font-sans font-bold opacity-75 flex items-center gap-1.5">
                            <TrendingUp className="w-3.5 h-3.5 text-[#dfb689]" /> Daily Sales Pipeline
                          </h4>
                          <p className="text-[9px] opacity-50 font-sans leading-tight">
                            Aggregate consignment values compiled chronologically by payment date.
                          </p>
                        </div>

                         <div className="w-full h-[180px] pt-2">
                          {chartData.length === 0 ? (
                            <div className={`w-full h-full rounded border border-dashed flex flex-col items-center justify-center text-center p-4 ${
                              isMens ? "border-emerald-950/50 bg-[#10150e]/40" : "border-blue-950/40 bg-[#0c1320]"
                            }`}>
                              <ShoppingBag className="w-8 h-8 opacity-25 stroke-[1.5] mb-1.5 text-[#dfb689]" />
                              <p className="font-serif text-xs italic text-stone-400">Waiting for live order receipts...</p>
                              <p className="text-[9px] opacity-40 max-w-[200px] mt-1 font-sans text-stone-500">
                                When a customer completes checkout, daily totals will plot in real-time.
                              </p>
                            </div>
                          ) : (
                            <ResponsiveContainer width="100%" height="100%">
                              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isMens ? "#143322" : "#131e33"} />
                                <XAxis 
                                  dataKey="date" 
                                  tickLine={false} 
                                  axisLine={false}
                                  tick={{ fill: isMens ? "#94a3b8" : "#94a3b8", fontSize: 9, fontFamily: "sans-serif" }}
                                />
                                <YAxis 
                                  tickLine={false} 
                                  axisLine={false}
                                  tick={{ fill: isMens ? "#94a3b8" : "#94a3b8", fontSize: 9, fontFamily: "sans-serif" }}
                                  tickFormatter={(val) => `₹${val >= 1000 ? (val / 1000) + 'k' : val}`}
                                />
                                <Tooltip content={<CustomTooltip />} cursor={{ fill: isMens ? 'rgba(255,255,255,0.03)' : 'rgba(255,255,255,0.02)' }} />
                                <Bar dataKey="total" radius={[3, 3, 0, 0]}>
                                  {chartData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill="#dfb689" fillOpacity={isMens ? 0.85 : 0.95} />
                                  ))}
                                </Bar>
                              </BarChart>
                            </ResponsiveContainer>
                          )}
                        </div>
                      </div>

                      <div className="border-t border-dashed border-stone-200 border-slate-800 pt-4 flex items-center justify-between text-[9px] opacity-50 font-sans">
                        <span>Private & Confidential Ledger Access Only</span>
                        <span>Fulfillment Centre System</span>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            )}
          </div>
        </motion.div>

        {/* Hand-lettered Atelier Consignment Note Overlay */}
        <AnimatePresence>
          {viewNoteOrder && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              {/* Note backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.7 }}
                exit={{ opacity: 0 }}
                onClick={() => setViewNoteOrder(null)}
                className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              />

              {/* Note Card */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 30 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 30 }}
                className="relative max-w-md w-full bg-[#faf6ee] text-[#1a1715] p-8 rounded-sm shadow-2xl border-2 border-[#dfb689] z-10 overflow-hidden font-serif"
                style={{
                  backgroundImage: "radial-gradient(#dfb689 0.5px, transparent 0.5px), radial-gradient(#dfb689 0.5px, #faf6ee 0.5px)",
                  backgroundSize: "20px 20px",
                  backgroundPosition: "0 0, 10px 10px"
                }}
              >
                {/* Vintage paper texture look overlay */}
                <div className="absolute inset-0 bg-gradient-to-tr from-[#faf6ee]/10 via-[#faf6ee]/5 to-[#eae1ce]/20 mix-blend-multiply pointer-events-none" />

                {/* Golden filigree corners */}
                <div className="absolute top-2 left-2 w-6 h-6 border-t-2 border-l-2 border-[#dfb689]/60" />
                <div className="absolute top-2 right-2 w-6 h-6 border-t-2 border-r-2 border-[#dfb689]/60" />
                <div className="absolute bottom-2 left-2 w-6 h-6 border-b-2 border-l-2 border-[#dfb689]/60" />
                <div className="absolute bottom-2 right-2 w-6 h-6 border-b-2 border-r-2 border-[#dfb689]/60" />

                {/* Close Button */}
                <button
                  onClick={() => setViewNoteOrder(null)}
                  className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-stone-200/50 text-[#5a4e45] transition-colors cursor-pointer z-20"
                  title="Close note"
                >
                  <X className="w-4 h-4" />
                </button>

                {/* Content Container */}
                <div className="relative z-10 space-y-6">
                  {/* Note Header */}
                  <div className="text-center space-y-1">
                    <p className="text-[9px] uppercase tracking-[0.4em] font-sans font-semibold text-[#8c6d48]">
                      ✦ Atelier Simi S. ✦
                    </p>
                    <h3 className="text-lg font-bold uppercase tracking-widest text-[#3d2e23]">
                      Consignment Note
                    </h3>
                    <div className="flex justify-center items-center gap-2 text-[10px] font-mono text-[#7a6a5d] mt-1">
                      <span>No. {viewNoteOrder.id}</span>
                      <span>•</span>
                      <span>{new Date(viewNoteOrder.date).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</span>
                    </div>
                  </div>

                  {/* Dotted Separator */}
                  <div className="border-b border-dashed border-[#dfb689]/50" />

                  {/* Order Details Segment */}
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <span className="text-[8px] uppercase tracking-widest font-sans font-bold text-[#8c6d48] block">
                        Consigned Recipient
                      </span>
                      <p className="text-sm font-bold text-[#2d221a] tracking-wide">
                        {viewNoteOrder.name}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[8px] uppercase tracking-widest font-sans font-bold text-[#8c6d48] block">
                        Contact Registry
                      </span>
                      <p className="text-xs font-medium text-[#4a3e35] font-sans">
                        {viewNoteOrder.phone}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-[8px] uppercase tracking-widest font-sans font-bold text-[#8c6d48] block">
                        Full Delivery Destination Address
                      </span>
                      <div className="p-3 bg-[#fdfaf5] border border-[#dfb689]/20 rounded-xs text-xs font-sans leading-relaxed text-[#4a3a2d] italic">
                        {viewNoteOrder.address}
                        <div className="font-bold mt-1.5 not-italic text-[#3d2e23] flex items-center gap-1.5 text-[11px] font-serif">
                          <MapPin className="w-3.5 h-3.5 text-[#dfb689]" />
                          {viewNoteOrder.city} - {viewNoteOrder.pincode}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Dotted Separator */}
                  <div className="border-b border-dashed border-[#dfb689]/50" />

                  {/* Ordered Pieces Segment */}
                  <div className="space-y-3">
                    <span className="text-[8px] uppercase tracking-widest font-sans font-bold text-[#8c6d48] block">
                      Commissioned Jewelry Masterpieces
                    </span>
                    <div className="space-y-2">
                      {viewNoteOrder.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-start text-xs">
                          <div className="max-w-[75%]">
                            <p className="font-bold text-[#3d2e23]">{item.name}</p>
                            <p className="text-[9px] text-[#7a6a5d] font-sans">
                              {item.carat} • {item.material}
                            </p>
                          </div>
                          <span className="font-mono font-semibold text-[#8c6d48]">
                            {item.price}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Note Footer */}
                  <div className="pt-4 flex justify-between items-end border-t border-[#dfb689]/30">
                    <div>
                      <p className="text-[8px] uppercase tracking-widest font-sans font-bold text-[#8c6d48]">
                        Total Value Assured
                      </p>
                      <p className="text-base font-bold text-[#8c6d48] font-mono">
                        INR {viewNoteOrder.totalPrice.toLocaleString()}
                      </p>
                    </div>

                    <div className="text-right space-y-1">
                      <p className="text-[8px] uppercase tracking-widest font-sans font-bold text-[#7a6a5d] italic">
                        Authorized Signature
                      </p>
                      <p className="font-serif text-sm italic font-semibold text-[#5c4a3a] select-none tracking-widest">
                        Simi S.
                      </p>
                    </div>
                  </div>

                  {/* Copy & Print Panel Actions */}
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={() => {
                        const text = `
ATELIER SIMI S. FINE JEWELRY - CONSIGNMENT NOTE
ORDER NUMBER: ${viewNoteOrder.id}
DATE: ${new Date(viewNoteOrder.date).toLocaleString()}

RECIPIENT: ${viewNoteOrder.name}
CONTACT: ${viewNoteOrder.phone}
ADDRESS: ${viewNoteOrder.address}
CITY: ${viewNoteOrder.city}
PINCODE: ${viewNoteOrder.pincode}

ITEMS ORDERED:
${viewNoteOrder.items.map((it) => `- ${it.name} (${it.carat} ${it.material}) - ${it.price}`).join("\n")}

TOTAL VALUE: INR ${viewNoteOrder.totalPrice.toLocaleString()}
                        `.trim();
                        navigator.clipboard.writeText(text);
                        setIsCopiedNote(true);
                        setTimeout(() => setIsCopiedNote(false), 2000);
                      }}
                      className="flex-1 py-2 rounded-xs border border-[#dfb689]/40 bg-[#fdfcf9] hover:bg-[#dfb689]/10 text-[#5a4e45] text-[10px] tracking-wider uppercase font-sans font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      {isCopiedNote ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" /> Note Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" /> Copy Shipping Note
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => {
                        window.print();
                      }}
                      className="py-2 px-4 rounded-xs border border-[#dfb689]/40 bg-[#fdfcf9] hover:bg-[#dfb689]/10 text-[#5a4e45] text-[10px] tracking-wider uppercase font-sans font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
                      title="Print note"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {/* Custom Confirmation Dialog */}
        <AnimatePresence>
          {confirmDialog.isOpen && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 0.7 }}
                exit={{ opacity: 0 }}
                onClick={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
                className="fixed inset-0 bg-black/80 backdrop-blur-sm"
              />
              <motion.div
                initial={{ opacity: 0, scale: 0.95, y: 15 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95, y: 15 }}
                className="relative max-w-sm w-full border p-6 rounded-sm shadow-2xl z-[110] text-center space-y-5 bg-[#12151b] border-slate-800 text-white"
              >
                <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto bg-amber-500/10 border border-amber-500/20 text-[#dfb689]">
                  <AlertCircle className="w-6 h-6" />
                </div>

                <div className="space-y-1.5">
                  <h4 className="font-serif text-sm uppercase tracking-wider font-bold">
                    Atelier Security Confirm
                  </h4>
                  <p className="text-[11px] font-sans text-slate-400 leading-relaxed max-w-xs mx-auto">
                    {confirmDialog.message}
                  </p>
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => setConfirmDialog(prev => ({ ...prev, isOpen: false }))}
                    className="flex-1 py-2.5 text-[9px] tracking-widest font-sans font-bold uppercase transition-colors rounded-sm border border-slate-700 hover:bg-slate-800 text-white cursor-pointer"
                  >
                    Dismiss
                  </button>
                  <button
                    onClick={handleConfirmAction}
                    className={`flex-1 py-2.5 text-[9px] tracking-widest font-sans font-bold uppercase transition-colors rounded-sm cursor-pointer ${
                      confirmDialog.type === "cancel"
                        ? "bg-red-600 hover:bg-red-700 text-white"
                        : "bg-[#dfb689] hover:bg-white text-black font-bold"
                    }`}
                  >
                    Confirm Action
                  </button>
                </div>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </AnimatePresence>
  );
}
