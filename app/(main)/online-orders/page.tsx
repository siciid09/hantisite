"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/app/contexts/AuthContext";
import { auth } from "@/lib/firebaseConfig";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { 
  Package, MapPin, Phone, User, CheckCircle2, XCircle, 
  Clock, MessageCircle, ChevronRight, Search, Filter, 
  ArrowLeft, ShoppingBag, AlertTriangle, Loader2, FileText
} from "lucide-react";

dayjs.extend(relativeTime);

// ============================================================================
// 📦 TYPES
// ============================================================================
interface OrderItem {
  productId: string;
  name: string;
  quantity: number;
  price: number;
  imageUrl?: string;
}

interface Order {
  id: string;
  displayId: string;
  customer: {
    name: string;
    phone: string;
    address: string;
  };
  items: OrderItem[];
  totalAmount: number;
  currency: string;
  status: "pending" | "approved" | "rejected";
  paymentMethod: string;
  notes?: string;
  createdAt: string;
}

// ============================================================================
// 🚀 MAIN COMPONENT
// ============================================================================
export default function OnlineOrdersPage() {
  const { user, loading: authLoading } = useAuth();
  
  // --- State ---
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "approved" | "rejected">("pending");
  const [isProcessing, setIsProcessing] = useState(false);

  // ==========================================================================
  // 🔄 FETCH ORDERS
  // ==========================================================================
  const fetchOrders = async () => {
    if (!auth.currentUser) return;
    try {
      setIsLoading(true);
      const token = await auth.currentUser.getIdToken();
      // Replace with your actual merchant orders API route
      const res = await fetch(`/api/orders/merchant`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();
      
      if (data.orders) {
        setOrders(data.orders);
        // Auto-select the first pending order if on desktop
        const firstPending = data.orders.find((o: Order) => o.status === "pending");
        if (firstPending && window.innerWidth >= 1024) {
          setSelectedOrder(firstPending);
        }
      }
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!authLoading && user) fetchOrders();
  }, [user, authLoading]);

  // ==========================================================================
  // 🧮 FILTERING
  // ==========================================================================
  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const matchesSearch = 
        order.displayId?.toLowerCase().includes(searchQuery.toLowerCase()) || 
        order.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customer.phone.includes(searchQuery);
      
      const matchesStatus = statusFilter === "all" || order.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    }).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [orders, searchQuery, statusFilter]);

  // ==========================================================================
  // ⚡ ACTIONS (Approve / Reject / WhatsApp)
  // ==========================================================================
  const handleUpdateStatus = async (orderId: string, newStatus: "approved" | "rejected") => {
    if (!auth.currentUser) return;
    const confirmMsg = newStatus === "approved" 
      ? "Approve this order? This will deduct stock and record a new sale." 
      : "Reject this order? The customer will not receive the items.";
      
    if (!window.confirm(confirmMsg)) return;

    setIsProcessing(true);
    try {
      const token = await auth.currentUser.getIdToken();
      
      // Call your API to update status, deduct stock, and create the sale document
      const res = await fetch(`/api/orders/merchant/${orderId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!res.ok) throw new Error("Failed to update order");

      // Update local UI state immediately
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      if (selectedOrder?.id === orderId) {
        setSelectedOrder(prev => prev ? { ...prev, status: newStatus } : null);
      }
      
    } catch (error) {
      console.error(error);
      alert("An error occurred while updating the order.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleWhatsApp = (order: Order) => {
    // Clean the phone number
    const phoneNum = order.customer.phone.replace(/[^0-9+]/g, '');
    const message = `Hello ${order.customer.name}, this is regarding your recent order (${order.displayId}) on our store.\n\nYour total is ${order.currency} ${order.totalAmount.toLocaleString()}.\n\n`;
    const whatsappUrl = `https://wa.me/${phoneNum}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  // ==========================================================================
  // 🎨 RENDERERS
  // ==========================================================================
  const StatusBadge = ({ status }: { status: string }) => {
    const styles = {
      pending: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border-orange-200 dark:border-orange-800/50",
      approved: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800/50",
      rejected: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800/50",
    }[status] || "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300";

    const Icon = status === 'approved' ? CheckCircle2 : status === 'rejected' ? XCircle : Clock;

    return (
      <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest border ${styles}`}>
        <Icon className="w-3.5 h-3.5" /> {status}
      </span>
    );
  };

  if (authLoading || isLoading) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-80px)] overflow-hidden bg-[#F8FAFC] dark:bg-slate-950 flex flex-col">
      
      {/* --- HEADER --- */}
      <header className="flex-shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 z-10">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white flex items-center gap-2">
            <ShoppingBag className="w-6 h-6 text-blue-600" /> Online Orders
          </h1>
          <p className="text-sm text-slate-500 font-medium mt-1">Manage incoming storefront purchases</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search ID, Name, Phone..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 bg-slate-100 dark:bg-slate-800 border-transparent rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:bg-white dark:focus:bg-slate-900 transition-all w-full sm:w-64"
            />
          </div>
        </div>
      </header>

      {/* --- MASTER-DETAIL LAYOUT --- */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* LEFT PANE: ORDER LIST */}
        <div className={`w-full lg:w-[400px] xl:w-[450px] flex-shrink-0 border-r border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 flex flex-col transition-transform duration-300 ${selectedOrder ? 'hidden lg:flex' : 'flex'}`}>
          
          {/* Status Filters */}
          <div className="p-4 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-x-auto scrollbar-hide">
            <div className="flex gap-2">
              {['pending', 'approved', 'rejected', 'all'].map((status) => (
                <button
                  key={status}
                  onClick={() => setStatusFilter(status as any)}
                  className={`px-4 py-2 rounded-lg text-sm font-bold capitalize whitespace-nowrap transition-all ${
                    statusFilter === status 
                      ? "bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-md" 
                      : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {status} {status === 'pending' && orders.filter(o => o.status === 'pending').length > 0 && `(${orders.filter(o => o.status === 'pending').length})`}
                </button>
              ))}
            </div>
          </div>

          {/* List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {filteredOrders.length === 0 ? (
              <div className="text-center py-10">
                <Package className="w-12 h-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1">No Orders Found</h3>
                <p className="text-sm text-slate-500">No {statusFilter !== 'all' ? statusFilter : ''} orders matching your criteria.</p>
              </div>
            ) : (
              filteredOrders.map(order => (
                <div 
                  key={order.id}
                  onClick={() => setSelectedOrder(order)}
                  className={`cursor-pointer p-4 rounded-2xl border transition-all duration-200 ${
                    selectedOrder?.id === order.id 
                      ? "bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-800 shadow-sm" 
                      : "bg-white border-slate-200 dark:bg-slate-900 dark:border-slate-800 hover:border-blue-300 hover:shadow-md"
                  }`}
                >
                  <div className="flex justify-between items-start mb-3">
                    <span className="font-black text-sm text-slate-900 dark:text-white">{order.displayId}</span>
                    <span className="text-xs font-semibold text-slate-500">{dayjs(order.createdAt).fromNow()}</span>
                  </div>
                  
                  <div className="flex items-center gap-2 mb-4">
                    <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500 flex-shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="overflow-hidden">
                      <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{order.customer.name}</p>
                      <p className="text-xs text-slate-500 font-medium truncate">{order.items.length} items • {order.currency} {order.totalAmount.toLocaleString()}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <StatusBadge status={order.status} />
                    <ChevronRight className={`w-5 h-5 ${selectedOrder?.id === order.id ? 'text-blue-600' : 'text-slate-400'}`} />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* RIGHT PANE: ORDER DETAILS */}
        <div className={`flex-1 flex flex-col bg-white dark:bg-slate-900 relative ${!selectedOrder ? 'hidden lg:flex items-center justify-center' : 'flex'}`}>
          
          {!selectedOrder ? (
            <div className="text-center text-slate-500">
              <FileText className="w-16 h-16 mx-auto mb-4 opacity-20" />
              <p className="text-lg font-bold">Select an order to view details</p>
            </div>
          ) : (
            <>
              {/* Mobile Back Button */}
              <div className="lg:hidden p-4 border-b border-slate-200 dark:border-slate-800 flex items-center gap-3">
                <button onClick={() => setSelectedOrder(null)} className="p-2 bg-slate-100 dark:bg-slate-800 rounded-full">
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <h2 className="font-black text-lg">Back to Orders</h2>
              </div>

              {/* Detail Header */}
              <div className="p-6 md:p-8 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-start justify-between gap-4 bg-slate-50/50 dark:bg-slate-950/50">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white">{selectedOrder.displayId}</h2>
                    <StatusBadge status={selectedOrder.status} />
                  </div>
                  <p className="text-sm text-slate-500 font-medium flex items-center gap-1.5">
                    <Clock className="w-4 h-4" /> Placed on {dayjs(selectedOrder.createdAt).format("MMM D, YYYY at h:mm A")}
                  </p>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Total Amount</p>
                  <p className="text-3xl font-black text-blue-600 dark:text-blue-400">
                    {selectedOrder.currency} {selectedOrder.totalAmount.toLocaleString()}
                  </p>
                </div>
              </div>

              {/* Detail Scrollable Body */}
              <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8">
                
                {/* Customer Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Customer Info */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-5 flex items-center gap-2">
                      <User className="w-4 h-4" /> Customer Details
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs text-slate-500 mb-0.5">Full Name</p>
                        <p className="font-bold text-slate-900 dark:text-white text-lg">{selectedOrder.customer.name}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-0.5">Phone Number</p>
                        <div className="flex items-center justify-between">
                          <p className="font-bold text-slate-900 dark:text-white text-lg">{selectedOrder.customer.phone}</p>
                          <button 
                            onClick={() => handleWhatsApp(selectedOrder)}
                            className="p-2 bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366] hover:text-white rounded-lg transition-colors flex items-center gap-2 text-sm font-bold"
                          >
                            <MessageCircle className="w-4 h-4" /> Chat
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Delivery Info */}
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                    <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-5 flex items-center gap-2">
                      <MapPin className="w-4 h-4" /> Delivery & Payment
                    </h3>
                    <div className="space-y-4">
                      <div>
                        <p className="text-xs text-slate-500 mb-0.5">Delivery Address</p>
                        <p className="font-bold text-slate-900 dark:text-white">{selectedOrder.customer.address}</p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500 mb-0.5">Payment Method</p>
                        <p className="font-bold text-slate-900 dark:text-white">{selectedOrder.paymentMethod}</p>
                      </div>
                      {selectedOrder.notes && (
                        <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded-xl border border-yellow-200 dark:border-yellow-800/50">
                          <p className="text-xs text-yellow-700 dark:text-yellow-500 font-bold mb-1">Customer Notes:</p>
                          <p className="text-sm text-yellow-800 dark:text-yellow-400">{selectedOrder.notes}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Ordered Items */}
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
                  <h3 className="text-sm font-black uppercase tracking-widest text-slate-400 mb-5 flex items-center gap-2">
                    <Package className="w-4 h-4" /> Ordered Items ({selectedOrder.items.length})
                  </h3>
                  
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="py-4 flex items-center gap-4 first:pt-0 last:pb-0">
                        <div className="w-16 h-16 bg-slate-50 dark:bg-slate-950 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 flex-shrink-0">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-300"><Package className="w-6 h-6"/></div>
                          )}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-bold text-slate-900 dark:text-white line-clamp-1">{item.name}</h4>
                          <p className="text-sm text-slate-500 font-medium">Qty: {item.quantity}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-black text-slate-900 dark:text-white">{selectedOrder.currency} {(item.price * item.quantity).toLocaleString()}</p>
                          <p className="text-xs text-slate-400">{selectedOrder.currency} {item.price.toLocaleString()} each</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

              {/* Detail Footer Actions (Only show if pending) */}
              {selectedOrder.status === "pending" && (
                <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col sm:flex-row gap-4">
                  <button 
                    disabled={isProcessing}
                    onClick={() => handleUpdateStatus(selectedOrder.id, "rejected")}
                    className="flex-1 py-4 bg-white dark:bg-slate-900 border-2 border-red-200 dark:border-red-900/50 text-red-600 dark:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 font-black rounded-2xl transition-all disabled:opacity-50"
                  >
                    Reject Order
                  </button>
                  <button 
                    disabled={isProcessing}
                    onClick={() => handleUpdateStatus(selectedOrder.id, "approved")}
                    className="flex-1 py-4 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-2xl shadow-xl shadow-blue-600/20 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {isProcessing ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                    Approve & Save Sale
                  </button>
                </div>
              )}

              {/* Status Alert if not pending */}
              {selectedOrder.status !== "pending" && (
                <div className="p-6 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-center">
                  <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold ${
                    selectedOrder.status === 'approved' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                  }`}>
                    {selectedOrder.status === 'approved' ? <CheckCircle2 className="w-4 h-4"/> : <XCircle className="w-4 h-4"/>}
                    This order has been {selectedOrder.status}.
                  </div>
                </div>
              )}

            </>
          )}
        </div>
      </div>
    </div>
  );
}