"use client";

import React, { useState, Suspense, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import useSWR, { useSWRConfig } from "swr";
import { useAuth } from "@/app/contexts/AuthContext";
import { auth } from "@/lib/firebaseConfig";
import { useSettings } from "@/app/contexts/SettingsContext";
import { useBranch } from "@/app/contexts/BranchContext";
import { EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";
import dayjs from "dayjs";
import { PDFDownloadLink } from "@react-pdf/renderer";
import { getTemplateComponent, ReportType } from "@/lib/pdfService";

// --- Modern Icons ---
import {
  Users, UserPlus, DollarSign, Loader2, X, ChevronLeft, ChevronRight,
  Trash2, Edit, AlertTriangle, Printer, CreditCard, Calendar, Lock, Eye, 
  User, History, Building2, MapPin, ShieldCheck, Mail, Phone, CheckCircle2,
  Download, Briefcase, ChevronDown, // <-- FIX: Added ChevronDown here
  FileText
} from "lucide-react";
import { cn } from "@/lib/utils";

// -----------------------------------------------------------------------------
// 💰 API Fetcher
// -----------------------------------------------------------------------------
const fetcher = async (url: string) => {
  const user = auth.currentUser;
  if (!user) throw new Error("User is not authenticated.");
  const token = await user.getIdToken();
  const res = await fetch(url, { headers: { Authorization: `Bearer ${token}` } });
  if (!res.ok) {
    const errorBody = await res.json();
    throw new Error(errorBody.error || `API Error: ${res.status}`);
  }
  return res.json();
};

// -----------------------------------------------------------------------------
// 🎁 Main Page & Suspense Wrapper
// -----------------------------------------------------------------------------
export default function HRPageWrapper() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <HRPage />
    </Suspense>
  );
}

// -----------------------------------------------------------------------------
// 📝 Main HR Page Component
// -----------------------------------------------------------------------------
const hrNavLinks = [
  { id: "employees", label: "Employee Directory", icon: Users },
  { id: "payroll", label: "Payroll & Salaries", icon: DollarSign },
];

function HRPage() {
  const { user, loading: authLoading, subscription } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { mutate } = useSWRConfig();

  // Modal States
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [employeeToEdit, setEmployeeToEdit] = useState<any>(null);
  const [assignBranchMember, setAssignBranchMember] = useState<any>(null);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [viewingMember, setViewingMember] = useState<any>(null);
  
  // PDF State
  const [pdfData, setPdfData] = useState<any | null>(null);
  const [PdfComponent, setPdfComponent] = useState<React.ElementType | null>(null);
  
  // Auth State
  const [isHRAccessGranted, setIsHRAccessGranted] = useState(false);

  const view = searchParams.get("view") || "employees";
  const page = parseInt(searchParams.get("page") || "1");
  const userRole = (user as any)?.role; 

  const apiUrl = `/api/hr?view=${view}&page=${page}`;
  
  const {
    data: apiData,
    error,
    isLoading: dataIsLoading,
  } = useSWR(
    !authLoading && user && isHRAccessGranted ? apiUrl : null, 
    fetcher
  );

  const isLoading = authLoading || (isHRAccessGranted && dataIsLoading);

  const handleTabChange = (newView: string) => router.push(`/hr?view=${newView}`);
  const handlePageChange = (newPage: number) => router.push(`/hr?view=${view}&page=${newPage}`);

  const handleOpenAddModal = () => {
    const userCount = apiData?.data?.length || 0; 
    const canAdd = (subscription?.planId === 'pro' && userCount < 10) || 
                   (subscription?.planId === 'unlimited') || 
                   (subscription?.planId === 'lifetime') ||
                   (userCount < 3); // Free tier default
                   
    if (canAdd) {
      setEmployeeToEdit(null);
      setIsFormModalOpen(true);
    } else {
      router.push("/subscription");
    }
  };

  const handleOpenEditModal = (member: any) => {
    setEmployeeToEdit(member);
    setIsFormModalOpen(true);
  };

  const handleOpenViewModal = (member: any) => {
    setViewingMember(member);
    setIsViewModalOpen(true);
  };
  
  const handleActionSuccess = () => {
    mutate(apiUrl); 
    setIsFormModalOpen(false);
    setEmployeeToEdit(null);
    setAssignBranchMember(null);
  };

  const handleShowPdfModal = (paymentData: any) => {
    const storeInfo = {
      name: subscription?.storeName || "My Store",
      address: subscription?.storeAddress || "123 Main St",
      phone: subscription?.storePhone || "555-1234",
      logoUrl: subscription?.logoUrl,
      planId: subscription?.planId,
    };
    const Template = getTemplateComponent('payroll' as ReportType, subscription);
    setPdfData({ data: paymentData, store: storeInfo });
    setPdfComponent(() => Template); 
  };

  if (authLoading || !user) return <LoadingSpinner />;
  
  if (!isHRAccessGranted) {
    return <PasswordReAuthModal onSuccess={() => setIsHRAccessGranted(true)} userEmail={user.email || ""} />;
  }

  if (userRole !== 'admin' && userRole !== 'hr' && userRole !== 'manager') {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] p-10 text-center">
        <div className="bg-red-50 dark:bg-red-900/20 p-6 rounded-full mb-6">
          <AlertTriangle className="h-16 w-16 text-red-500" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Access Denied</h1>
        <p className="mt-3 text-gray-600 dark:text-gray-400 max-w-md">
          You do not have the required permissions to view or manage HR data. Please contact your system administrator.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen max-w-7xl p-4 pt-6 md:p-8">
      
      {/* Header */}
      <header className="mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">HR & Staff</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Manage your team, roles, branches, and payroll.</p>
        </div>
        
        {view === 'employees' && (
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-500/20 hover:bg-blue-700 active:scale-[0.98] transition-all"
          >
            <UserPlus className="h-4 w-4" />
            Add Employee
          </button>
        )}
      </header>

      {/* Modern Tabs */}
      <div className="mb-8 flex items-center gap-2 overflow-x-auto border-b border-gray-200 dark:border-gray-800 pb-px hide-scrollbar">
        {hrNavLinks.map((link) => (
          <button
            key={link.id}
            onClick={() => handleTabChange(link.id)}
            className={cn(
              "flex-shrink-0 flex items-center gap-2.5 px-4 py-3 text-sm font-semibold transition-all border-b-2",
              view === link.id
                ? "border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400"
                : "border-transparent text-gray-500 hover:text-gray-800 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-200"
            )}
          >
            <link.icon className={cn("h-4 w-4", view === link.id ? "text-blue-600 dark:text-blue-400" : "text-gray-400")} />
            {link.label}
          </button>
        ))}
      </div>

      {/* Main Content Area */}
      <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
        {isLoading && <LoadingSpinner />}
        {error && <ErrorDisplay error={error} />}
        {apiData && (
          <>
            {/* --- V2 SMART ANALYTICS (KPI DASHBOARD) --- */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {view === 'employees' && (
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-5 text-white shadow-lg shadow-blue-500/20 flex items-center justify-between">
                  <div>
                    <p className="text-blue-100 text-xs font-black uppercase tracking-widest mb-1">Total Employees</p>
                    <h3 className="text-3xl font-black">{apiData.kpis?.totalEmployees || 0}</h3>
                  </div>
                  <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm shadow-inner">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                </div>
              )}
              {view === 'payroll' && (
                <>
                  <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-5 text-white shadow-lg shadow-emerald-500/20 flex items-center justify-between">
                    <div>
                      <p className="text-emerald-100 text-xs font-black uppercase tracking-widest mb-1">Total Monthly Payroll</p>
                      <h3 className="text-3xl font-black">${(apiData.kpis?.totalMonthlyPayroll || 0).toLocaleString(undefined, {minimumFractionDigits: 2})}</h3>
                    </div>
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm shadow-inner">
                      <DollarSign className="w-6 h-6 text-white" />
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl p-5 text-white shadow-lg shadow-purple-500/20 flex items-center justify-between">
                    <div>
                      <p className="text-purple-100 text-xs font-black uppercase tracking-widest mb-1">Active Salaried Staff</p>
                      <h3 className="text-3xl font-black">{apiData.kpis?.activeSalaries || 0}</h3>
                    </div>
                    <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm shadow-inner">
                      <UserPlus className="w-6 h-6 text-white" />
                    </div>
                  </div>
                </>
              )}
            </div>

            {view === 'employees' && (
              <EmployeeList 
                data={apiData} 
                onPageChange={handlePageChange}
                onEdit={handleOpenEditModal} 
                onView={handleOpenViewModal}
                onAssignBranch={setAssignBranchMember} 
                userRole={userRole}
              />
            )}
      
            {view === 'payroll' && (
              <PayrollSalaries 
                data={apiData} 
                onPageChange={handlePageChange} 
                onSuccess={handleActionSuccess}
                onPrintVoucher={handleShowPdfModal}
              />
            )}
          </>
        )}
      </div>
      
      {/* --- Unified Form Modal (Add & Edit) --- */}
      {isFormModalOpen && (
        <EmployeeFormModal
          employeeToEdit={employeeToEdit}
          onClose={() => { setIsFormModalOpen(false); setEmployeeToEdit(null); }}
          onSuccess={handleActionSuccess}
        />
      )}

      {/* --- Quick Assign Branch Modal --- */}
      {assignBranchMember && (
        <AssignBranchModal
          member={assignBranchMember}
          onClose={() => setAssignBranchMember(null)}
          onSuccess={handleActionSuccess}
        />
      )}

      {/* --- View Employee Modal --- */}
      {isViewModalOpen && viewingMember && (
        <ViewEmployeeModal
          member={viewingMember}
          onClose={() => { setIsViewModalOpen(false); setViewingMember(null); }}
        />
      )}
      
      {/* --- PDF Download Modal --- */}
      {pdfData && PdfComponent && (
        <ModalBase title="PDF Ready for Download" onClose={() => setPdfData(null)}>
          <div className="mt-4 space-y-4">
            <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-xl flex items-start gap-4 border border-blue-100 dark:border-blue-800">
              <FileText className="h-8 w-8 text-blue-600 mt-1" />
              <div>
                <h4 className="font-bold text-gray-900 dark:text-white">Payroll Voucher</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                  The salary receipt for <span className="font-semibold">{pdfData.data.userName}</span> is ready to be downloaded or printed.
                </p>
              </div>
            </div>
            
            <PDFDownloadLink
              document={<PdfComponent data={pdfData.data} store={pdfData.store} />}
              fileName={`Payroll_${pdfData.data.userName.replace(" ", "_")}.pdf`}
              className="w-full flex justify-center items-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 disabled:opacity-50 transition-all active:scale-[0.98]"
            >
              {({ loading }) => 
                loading ? (
                  <><Loader2 className="h-5 w-5 animate-spin" /> Generating PDF...</>
                ) : (
                  <><Download className="h-5 w-5" /> Download PDF Receipt</>
                )
              }
            </PDFDownloadLink>
          </div>
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              className="rounded-lg px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors"
              onClick={() => setPdfData(null)}
            >
              Close
            </button>
          </div>
        </ModalBase>
      )}
  
    </div>
  );
}

// -----------------------------------------------------------------------------
// 🧩 Tab 1: Employee List (Super Modern UI)
// -----------------------------------------------------------------------------
const EmployeeList = ({ data, onPageChange, onEdit, onView, onAssignBranch, userRole }: { 
  data: any, 
  onPageChange: (p: number) => void,
  onEdit: (member: any) => void,
  onView: (member: any) => void,
  onAssignBranch: (member: any) => void,
  userRole: string 
}) => {
  const { mutate } = useSWRConfig();
  const { branches } = useBranch();
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [memberToDelete, setMemberToDelete] = useState<any>(null);
  
  const handleConfirmDelete = async () => {
    if (!memberToDelete || !memberToDelete.id) return;
    const { id } = memberToDelete;
    setIsDeleting(id);
    setMemberToDelete(null); 
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("User not authenticated.");
      const token = await user.getIdToken();
      const res = await fetch(`/api/hr/employees/${id}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error("Failed to delete user.");
      mutate((key) => typeof key === 'string' && key.startsWith('/api/hr'));
    } catch (err: any) {
      console.error(`Error: ${err.message}`);
    } finally {
      setIsDeleting(null);
    }
  };
  
  const getRoleBadge = (role: string) => {
    switch(role?.toLowerCase()) {
      case 'admin': return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border border-purple-200 dark:border-purple-800';
      case 'manager': return 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800';
      case 'hr': return 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-400 border border-pink-200 dark:border-pink-800';
      case 'cashier': return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400 border border-orange-200 dark:border-orange-800';
      default: return 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300 border border-gray-200 dark:border-gray-700';
    }
  };

  const getBranchName = (branchId: string) => {
    if (!branchId || branchId === 'all') return 'Global (All Branches)';
    return branches?.find((b: any) => b.id === branchId)?.name || 'Unknown Branch';
  };

  return (
    <>
      <Card className="p-0 overflow-hidden shadow-sm border border-gray-200 dark:border-gray-800 rounded-2xl">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
            <thead className="bg-gray-50/50 dark:bg-gray-800/30">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Employee</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Contact</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Role & Access</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 bg-white dark:bg-gray-900">
              {data.data.map((member: any) => (
                <tr key={member.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors group">
                  
                  {/* Avatar & Name */}
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex items-center gap-4">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-lg shadow-inner ring-2 ring-white dark:ring-gray-900">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 dark:text-white text-base">{member.name}</div>
                        <div className="text-sm text-gray-500 flex items-center gap-1.5 mt-0.5">
                          <Mail className="h-3.5 w-3.5 text-gray-400"/> {member.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  
                  {/* Contact Info */}
                  <td className="px-6 py-5 whitespace-nowrap">
                    {member.phone ? (
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-300 flex items-center gap-2">
                        <Phone className="h-4 w-4 text-gray-400"/> {member.phone}
                      </div>
                    ) : <span className="text-sm text-gray-400 italic">No phone added</span>}
                    {member.address && (
                      <div className="text-xs text-gray-500 flex items-center gap-2 mt-1">
                        <MapPin className="h-3.5 w-3.5 text-gray-400"/> {member.address}
                      </div>
                    )}
                  </td>
                  
                  {/* Badges */}
                  <td className="px-6 py-5 whitespace-nowrap">
                    <div className="flex flex-col gap-2 items-start">
                      <span className={cn("inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wide uppercase shadow-sm", getRoleBadge(member.role))}>
                        <ShieldCheck className="h-3.5 w-3.5" /> {member.role}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2.5 py-1 rounded-md">
                        <Building2 className="h-3.5 w-3.5 text-gray-500" /> {getBranchName(member.assignedBranchId)}
                      </span>
                    </div>
                  </td>
                  
                  {/* Actions */}
                  <td className="px-6 py-5 whitespace-nowrap text-right">
                    {(userRole === 'admin' || userRole === 'hr' || userRole === 'manager') && (
                      <div className="flex items-center justify-end gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button onClick={() => onAssignBranch(member)} className="rounded-lg p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-900/20 dark:text-indigo-400 dark:hover:bg-indigo-900/40 transition-colors" title="Change Branch Access" disabled={!!isDeleting}>
                          <MapPin className="h-4.5 w-4.5" />
                        </button>
                        <button onClick={() => onView(member)} className="rounded-lg p-2 text-gray-600 bg-gray-100 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors" title="View Profile" disabled={!!isDeleting}>
                          <Eye className="h-4.5 w-4.5" />
                        </button>
                        <button onClick={() => onEdit(member)} className="rounded-lg p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 dark:bg-blue-900/20 dark:text-blue-400 dark:hover:bg-blue-900/40 transition-colors" title="Edit Employee" disabled={!!isDeleting}>
                          <Edit className="h-4.5 w-4.5" />
                        </button>
                        <button onClick={() => setMemberToDelete(member)} className="rounded-lg p-2 text-red-600 bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:text-red-400 dark:hover:bg-red-900/40 transition-colors disabled:opacity-50" title="Delete Account" disabled={!!isDeleting}>
                          {isDeleting === member.id ? <Loader2 className="h-4.5 w-4.5 animate-spin" /> : <Trash2 className="h-4.5 w-4.5" />}
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.data.length === 0 && <TableEmptyState message="No team members found." />}
        <div className="px-6 pb-4 pt-2 border-t border-gray-100 dark:border-gray-800">
          <Pagination currentPage={data.pagination.currentPage} hasMore={data.pagination.hasMore} onPageChange={onPageChange} />
        </div>
      </Card>

      {memberToDelete && (
        <DeleteConfirmModal memberName={memberToDelete.name} onClose={() => setMemberToDelete(null)} onConfirm={handleConfirmDelete} />
      )}
    </>
  );
};


// -----------------------------------------------------------------------------
// 🧩 Tab 2: Payroll & Salaries
// -----------------------------------------------------------------------------
const PayrollSalaries = ({ data, onPageChange, onSuccess, onPrintVoucher }: { 
  data: any, 
  onPageChange: (p: number) => void, 
  onSuccess: () => void,
  onPrintVoucher: (payment: any) => void
}) => {
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [payingEntry, setPayingEntry] = useState<any>(null);

  const handleOpenPayModal = (entry: any) => { setPayingEntry(entry); setIsPayModalOpen(true); };
  const handlePaySuccess = () => { setIsPayModalOpen(false); setPayingEntry(null); onSuccess(); };

  return (
    <>
      <Card className="p-0 overflow-hidden shadow-sm border border-gray-200 dark:border-gray-800 rounded-2xl mb-8">
        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex justify-between items-center">
          <div>
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">Active Salaries</h2>
            <p className="text-sm text-gray-500">Manage base salaries and issue new payments.</p>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
            <thead className="bg-gray-50/50 dark:bg-gray-800/30">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Employee</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Base Salary</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Frequency</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 bg-white dark:bg-gray-900">
              {data.data.salaries.map((entry: any) => (
                <tr key={entry.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap font-bold text-gray-900 dark:text-white flex items-center gap-3">
                    <User className="h-5 w-5 text-gray-400" />
                    {entry.userName}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-base font-extrabold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-3 py-1 rounded-lg border border-green-100 dark:border-green-800">
                      ${entry.baseSalary.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-500 uppercase tracking-wider">{entry.frequency}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <button 
                      onClick={() => handleOpenPayModal(entry)}
                      className="inline-flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-bold text-white shadow-sm hover:bg-green-700 transition-colors active:scale-95"
                    >
                      <CreditCard className="h-4 w-4" /> Issue Pay
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.data.salaries.length === 0 && <TableEmptyState message="No salary records found. Add employees to see them here." />}
      </Card>

      <Card className="p-0 overflow-hidden shadow-sm border border-gray-200 dark:border-gray-800 rounded-2xl">
        <div className="px-6 py-5 border-b border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">Recent Payment History</h2>
          <p className="text-sm text-gray-500">A log of all issued payroll vouchers.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
            <thead className="bg-gray-50/50 dark:bg-gray-800/30">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Employee</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
                <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Method</th>
                <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Voucher</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-800 bg-white dark:bg-gray-900">
              {data.data.history.map((payment: any) => (
                <tr key={payment.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                    <div className="flex items-center gap-2"><Calendar className="h-4 w-4 text-gray-400" /> {dayjs(payment.payDate).format("MMM DD, YYYY")}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap font-bold text-gray-900 dark:text-white">{payment.userName}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-extrabold text-gray-900 dark:text-white">
                    {payment.amount.toFixed(2)} {payment.currency}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-500 capitalize">{payment.paymentMethod}</td>
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <button 
                      onClick={() => onPrintVoucher(payment)}
                      className="inline-flex items-center gap-2 rounded-lg bg-gray-100 dark:bg-gray-800 px-3 py-2 text-xs font-bold text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                    > 
                      <Printer className="h-4 w-4" /> Print
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {data.data.history.length === 0 && <TableEmptyState message="No payment history found." />}
        <div className="px-6 pb-4 pt-2 border-t border-gray-100 dark:border-gray-800">
          <Pagination currentPage={data.pagination.currentPage} hasMore={data.pagination.hasMore} onPageChange={onPageChange} />
        </div>
      </Card>

      {isPayModalOpen && payingEntry && (
        <PayModal entry={payingEntry} onClose={() => setIsPayModalOpen(false)} onSuccess={handlePaySuccess} />
      )}
    </>
  );
};

// -----------------------------------------------------------------------------
// 🧩 DRY Unified Employee Form Modal (Add & Edit Combined)
// -----------------------------------------------------------------------------
const EmployeeFormModal = ({ employeeToEdit, onClose, onSuccess }: { employeeToEdit: any | null, onClose: () => void, onSuccess: () => void }) => {
  const { branches } = useBranch(); 
  const isEditMode = !!employeeToEdit;

  const [formData, setFormData] = useState({
    name: employeeToEdit?.name || "",
    email: employeeToEdit?.email || "",
    password: "", // Always empty initially (only used if adding or overriding)
    phone: employeeToEdit?.phone || "",
    role: employeeToEdit?.role || "user",
    address: employeeToEdit?.address || "",
    gender: employeeToEdit?.gender || "male",
    baseSalary: employeeToEdit?.baseSalary || "0",
    assignedBranchId: employeeToEdit?.assignedBranchId || "" 
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  // If editing, fetch their salary dynamically to populate the field
  useEffect(() => {
    if (isEditMode && employeeToEdit.id) {
      const fetchSalary = async () => {
        try {
          const res = await fetcher(`/api/hr?view=payroll`);
          const salaryEntry = res.data?.salaries?.find((s: any) => s.userId === employeeToEdit.id);
          if (salaryEntry) setFormData(prev => ({ ...prev, baseSalary: salaryEntry.baseSalary.toString() }));
        } catch (err) {}
      };
      fetchSalary();
    }
  }, [isEditMode, employeeToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.role || !formData.assignedBranchId) {
      setError("Name, Email, Role, and Assigned Branch are strictly required.");
      return;
    }
    
    setIsSaving(true); 
    setError("");
    
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("User not authenticated.");
      const token = await user.getIdToken();
      
      const endpoint = isEditMode ? `/api/hr/employees/${employeeToEdit.id}` : "/api/hr";
      const method = isEditMode ? "PUT" : "POST";
      
      // If editing, merge the storeId and userName that the backend expects
      const payload = isEditMode 
        ? { ...formData, storeId: employeeToEdit.storeId, userName: formData.name }
        : formData;

      const res = await fetch(endpoint, {
        method: method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      
      if (!res.ok) throw new Error((await res.json()).error || "Failed to save employee.");
      onSuccess();
    } catch (err: any) { 
      setError(err.message); 
    } finally { 
      setIsSaving(false); 
    }
  };

  return (
    <ModalBase title={isEditMode ? "Edit Employee Profile" : "Add New Employee"} onClose={onClose} size="lg">
      <form onSubmit={handleSubmit} className="space-y-5 mt-2">
        
        {/* Name & Email */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormInput label="Full Name *" name="name" value={formData.name} onChange={handleChange} required />
          <FormInput 
            label="Email Address *" 
            name="email" 
            type="email" 
            value={formData.email} 
            onChange={handleChange} 
            required 
            disabled={isEditMode} // Cannot easily change auth email via this route
            helpText={isEditMode ? "Email cannot be changed." : undefined}
          />
        </div>
        
        {/* Password & Phone */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormInput 
            label={isEditMode ? "Reset Password (Optional)" : "Password *"} 
            name="password" 
            type="password" 
            value={formData.password} 
            onChange={handleChange} 
            placeholder={isEditMode ? "Leave blank to keep current" : "Default: 'password123'"} 
          />
          <FormInput label="Phone Number" name="phone" type="tel" value={formData.phone} onChange={handleChange} placeholder="e.g. 063..." />
        </div>
        
        <FormInput label="Home Address" name="address" value={formData.address} onChange={handleChange} placeholder="City, District..." />
        
        {/* Access Control Box */}
        <div className="p-5 bg-gray-50 dark:bg-gray-800/50 border border-gray-100 dark:border-gray-700 rounded-xl space-y-5 mt-2">
          <h4 className="font-bold text-gray-900 dark:text-white flex items-center gap-2"><Lock className="h-4 w-4"/> Access & Permissions</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <FormSelect label="System Role *" name="role" value={formData.role} onChange={handleChange} required>
              <option value="user">Staff / User</option>
              <option value="cashier">Cashier (POS Only)</option>
              <option value="manager">Manager</option>
              <option value="hr">HR Admin</option> 
              <option value="admin">Super Admin</option>
            </FormSelect>
            
            <FormSelect label="Assigned Branch *" name="assignedBranchId" value={formData.assignedBranchId} onChange={handleChange} required>
              <option value="" disabled>-- Select a Branch --</option>
              <option value="all">🌐 Global (Can see all branches)</option>
              {branches?.map((b: any) => (
                <option key={b.id} value={b.id}>🏢 {b.name}</option>
              ))}
            </FormSelect>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            * Assigning a specific branch restricts this employee's visibility. They will only see sales, stock, and customers tied to that specific location.
          </p>
        </div>

        {/* HR Data */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormSelect label="Gender" name="gender" value={formData.gender} onChange={handleChange}>
            <option value="male">Male</option>
            <option value="female">Female</option>
            <option value="other">Other</option>
          </FormSelect>
          <FormInput label="Base Salary (Monthly)" name="baseSalary" type="number" min="0" step="0.01" value={formData.baseSalary} onChange={handleChange} />
        </div>
        
        {error && (
          <div className="flex items-center gap-3 p-4 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-400 rounded-xl border border-red-100 dark:border-red-800/50">
            <AlertTriangle className="h-5 w-5 flex-shrink-0" />
            <p className="text-sm font-semibold">{error}</p>
          </div>
        )}
        
        <div className="flex justify-end gap-3 pt-6 border-t border-gray-100 dark:border-gray-800">
          <button type="button" onClick={onClose} className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={isSaving} className="flex min-w-[140px] items-center justify-center rounded-xl bg-blue-600 px-6 py-3 text-sm font-bold text-white shadow-md hover:bg-blue-700 disabled:opacity-50 transition-all active:scale-[0.98]">
            {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : (isEditMode ? "Save Changes" : "Create Employee")}
          </button>
        </div>
      </form>
    </ModalBase>
  );
};

// --- Quick Assign Branch Modal ---
const AssignBranchModal = ({ member, onClose, onSuccess }: { member: any, onClose: () => void, onSuccess: () => void }) => {
  const { branches } = useBranch();
  const [assignedBranchId, setAssignedBranchId] = useState(member.assignedBranchId || "");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignedBranchId) {
      setError("Please select a branch.");
      return;
    }

    setIsSaving(true); setError("");
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("User not authenticated.");
      const token = await user.getIdToken();
      
      // Partial PUT request via the combined edit logic (backend must support partials or ignore missing fields)
      // Since the backend PUT expects the full object, we pass the member data back, just swapping the branch.
      const payload = {
         ...member,
         assignedBranchId,
         storeId: member.storeId,
         userName: member.name
      };

      const res = await fetch(`/api/hr/employees/${member.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to assign branch.");
      onSuccess();
    } catch (err: any) { setError(err.message); } finally { setIsSaving(false); }
  };

  return (
    <ModalBase title="Assign Location Access" onClose={onClose} size="md">
      <div className="flex items-center gap-4 mb-6 bg-indigo-50 p-4 rounded-xl dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/30">
        <div className="h-14 w-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 text-white flex items-center justify-center font-bold text-xl shadow-md ring-4 ring-white dark:ring-gray-800">
          {member.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h3 className="font-bold text-gray-900 dark:text-white text-lg">{member.name}</h3>
          <p className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 capitalize flex items-center gap-1.5 mt-0.5">
            <ShieldCheck className="h-3.5 w-3.5" /> {member.role} Role
          </p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <FormSelect label="Select Branch/Location *" name="assignedBranchId" value={assignedBranchId} onChange={(e: any) => setAssignedBranchId(e.target.value)} required>
          <option value="" disabled>-- Select a Branch --</option>
          <option value="all">🌐 Global (Can access all branches)</option>
          {branches?.map((b: any) => (
            <option key={b.id} value={b.id}>🏢 {b.name}</option>
          ))}
        </FormSelect>
        <div className="bg-amber-50 dark:bg-amber-900/20 p-4 rounded-xl border border-amber-100 dark:border-amber-800/30 flex gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-sm text-amber-800 dark:text-amber-300 leading-relaxed font-medium">
            Assigning a specific branch restricts this employee from seeing or selling products belonging to other branches.
          </p>
        </div>
        {error && <p className="text-sm font-bold text-red-600 bg-red-50 p-3 rounded-lg dark:bg-red-900/30 dark:text-red-400">{error}</p>}
        <div className="flex justify-end gap-3 pt-6 border-t border-gray-100 dark:border-gray-800 mt-6">
          <button type="button" onClick={onClose} className="rounded-xl border border-gray-200 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors">Cancel</button>
          <button type="submit" disabled={isSaving} className="flex min-w-[140px] items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors shadow-md active:scale-[0.98]">
            {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Update Access"}
          </button>
        </div>
      </form>
    </ModalBase>
  );
};

// --- View Employee Modal ---
const ViewEmployeeModal = ({ member, onClose }: { member: any, onClose: () => void }) => {
  const [activeTab, setActiveTab] = useState("info");
  
  const { data: payrollData, error, isLoading } = useSWR(`/api/hr?view=payroll`, fetcher);

  const salary = payrollData?.data?.salaries.find((s: any) => s.userId === member.id);
  const history = payrollData?.data?.history.filter((h: any) => h.userId === member.id);

  return (
    <ModalBase title="Employee Profile" onClose={onClose} size="lg">
      <div className="flex items-center gap-5 p-6 bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 -mx-6 -mt-2 border-b border-gray-200 dark:border-gray-800 mb-6">
        <div className="h-20 w-20 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-3xl shadow-lg ring-4 ring-white dark:ring-gray-900">
          {member.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">{member.name}</h2>
          <div className="flex gap-2 mt-2">
            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300 uppercase tracking-wide">
              {member.role}
            </span>
            <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-gray-200 text-gray-700 dark:bg-gray-700 dark:text-gray-300 uppercase tracking-wide">
              {member.assignedBranchId === 'all' || !member.assignedBranchId ? 'Global' : 'Assigned Branch'}
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 mb-6">
        <button onClick={() => setActiveTab("info")} className={cn("flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors", activeTab === "info" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white")}>
          <User className="h-4 w-4" /> Personal Info
        </button>
        <button onClick={() => setActiveTab("history")} className={cn("flex items-center gap-2 px-4 py-3 text-sm font-semibold border-b-2 transition-colors", activeTab === "history" ? "border-blue-600 text-blue-600" : "border-transparent text-gray-500 hover:text-gray-900 dark:hover:text-white")}>
          <History className="h-4 w-4" /> Payment History
        </button>
      </div>

      <div className="min-h-[250px]">
        {activeTab === "info" && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <InfoBox label="Email Address" value={member.email} icon={Mail} />
              <InfoBox label="Phone Number" value={member.phone || 'N/A'} icon={Phone} />
            </div>
            <InfoBox label="Home Address" value={member.address || 'N/A'} icon={MapPin} fullWidth />
            <div className="grid grid-cols-2 gap-4 mt-6 pt-6 border-t border-gray-100 dark:border-gray-800">
               {isLoading ? <LoadingSpinner /> : (
                 <div className="bg-green-50 dark:bg-green-900/20 p-5 rounded-2xl border border-green-100 dark:border-green-800 col-span-2 sm:col-span-1">
                   <p className="text-xs font-bold text-green-600 dark:text-green-400 uppercase tracking-wider mb-1">Base Salary</p>
                   <p className="text-3xl font-black text-green-700 dark:text-green-300">
                     {salary ? `$${salary.baseSalary.toFixed(2)}` : 'Not Set'}
                   </p>
                   <p className="text-sm font-medium text-green-600/80 mt-1 capitalize">{salary?.frequency || 'Monthly'}</p>
                 </div>
               )}
            </div>
          </div>
        )}
        {activeTab === "history" && (
          <EmployeeHistoryTab history={history || []} isLoading={isLoading} error={error} />
        )}
      </div>
    </ModalBase>
  );
};

const InfoBox = ({ label, value, icon: Icon, fullWidth = false }: { label: string, value: string, icon: any, fullWidth?: boolean }) => (
  <div className={cn("p-4 rounded-xl border border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/30", fullWidth ? "col-span-2" : "")}>
    <div className="flex items-center gap-2 mb-2">
      <Icon className="h-4 w-4 text-gray-400" />
      <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</span>
    </div>
    <p className="font-semibold text-gray-900 dark:text-white text-base">{value}</p>
  </div>
);

const EmployeeHistoryTab = ({ history, isLoading, error }: { history: any[], isLoading: boolean, error: any }) => {
  if (isLoading) return <LoadingSpinner />;
  if (error) return <ErrorDisplay error={error} />;

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 dark:border-gray-800 shadow-sm">
      {history.length === 0 ? (
        <TableEmptyState message="No payment history found for this employee." />
      ) : (
        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-800">
          <thead className="bg-gray-50/50 dark:bg-gray-800/50">
            <tr>
              <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Date</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Amount</th>
              <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Method</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800 bg-white dark:bg-gray-900">
            {history.map((payment: any) => (
              <tr key={payment.id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/50 transition-colors">
                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">{dayjs(payment.payDate).format("DD MMM YYYY")}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm font-bold text-green-600 dark:text-green-400">{payment.amount.toFixed(2)} {payment.currency}</td>
                <td className="px-4 py-4 whitespace-nowrap text-sm font-medium text-gray-500 capitalize">{payment.paymentMethod}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

// --- Pay Modal ---
const PayModal = ({ entry, onClose, onSuccess }: { entry: any, onClose: () => void, onSuccess: () => void }) => {
  const { currencies, primaryCurrency } = useSettings(); 
  const [formData, setFormData] = useState({
    amount: entry.baseSalary.toFixed(2),
    currency: primaryCurrency || "USD", 
    payDate: dayjs().format("YYYY-MM-DD"),
    notes: "",
    paymentMethod: "", 
  });
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  const paymentMethodsByCurrency: { [key: string]: string[] } = {
    USD: ["Cash", "Bank", "Zaad", "EDahab", "Somnet", "EVC Plus", "Sahal", "Other"],
    SOS: ["Cash", "Bank", "Other"],
    SLSH: ["Cash", "Bank", "EDahab", "Zaad", "Other"],
    BIRR: ["Cash", "Bank", "eBirr", "Other"],
    KSH: ["Bank", "Cash", "M-Pesa", "Other"],
    EUR: ["Cash", "Bank", "Other"],
  };

  const currentPaymentMethods = paymentMethodsByCurrency[formData.currency] || ["Cash", "Bank", "Other"];
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (name === "currency") setFormData(prev => ({ ...prev, paymentMethod: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.amount || !formData.payDate || !formData.paymentMethod) { 
      setError("Amount, Pay Date, and Payment Method are required.");
      return;
    }
    
    setIsSaving(true); setError("");
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("User not authenticated.");
      const token = await user.getIdToken();
      
      const payload = { ...formData, userId: entry.userId, userName: entry.userName };
      const res = await fetch("/api/hr/payroll", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error((await res.json()).error || "Failed to record payment.");
      onSuccess();
    } catch (err: any) { setError(err.message); } finally { setIsSaving(false); }
  };

  return (
    <ModalBase title={`Issue Pay: ${entry.userName}`} onClose={onClose} size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="bg-green-50 dark:bg-green-900/20 p-4 rounded-xl border border-green-100 dark:border-green-800 mb-4 flex items-center justify-between">
           <span className="text-sm font-bold text-green-800 dark:text-green-300">Base Salary</span>
           <span className="text-2xl font-black text-green-700 dark:text-green-400">${entry.baseSalary.toFixed(2)}</span>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormInput label="Pay Date" name="payDate" type="date" value={formData.payDate} onChange={handleChange} required />
          <FormInput label="Amount" name="amount" type="number" step="0.01" value={formData.amount} onChange={handleChange} required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <FormSelect label="Currency" name="currency" value={formData.currency} onChange={handleChange}>
            {currencies.map(c => <option key={c} value={c}>{c}</option>)}
          </FormSelect>
          <FormSelect label="Payment Method" name="paymentMethod" value={formData.paymentMethod} onChange={handleChange} required>
            <option value="" disabled>Select method</option>
            {currentPaymentMethods.map(method => <option key={method} value={method}>{method}</option>)}
          </FormSelect>
        </div>
        <div className="pt-2">
          <label className="mb-1.5 block text-sm font-bold text-gray-900 dark:text-white">Notes (Optional)</label>
          <textarea name="notes" value={formData.notes} onChange={(e) => handleChange(e as any)} rows={2} className="block w-full rounded-xl border border-gray-300 px-4 py-3 text-sm text-gray-900 shadow-sm focus:border-blue-500 focus:ring-blue-100 dark:border-gray-700 dark:bg-gray-800 dark:text-white resize-none" />
        </div>
        
        {error && <p className="text-sm font-bold text-red-600 bg-red-50 p-3 rounded-lg dark:bg-red-900/30 dark:text-red-400">{error}</p>}
        
        <div className="flex justify-end gap-3 pt-6 border-t border-gray-100 dark:border-gray-800 mt-4">
          <button type="button" onClick={onClose} className="rounded-xl border bg-white px-5 py-2.5 text-sm font-semibold hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 transition-colors">Cancel</button>
          <button type="submit" disabled={isSaving} className="flex min-w-[140px] items-center justify-center rounded-xl bg-green-600 px-5 py-2.5 text-sm font-bold text-white shadow-md hover:bg-green-700 disabled:opacity-50 transition-all active:scale-[0.98]">
            {isSaving ? <Loader2 className="h-5 w-5 animate-spin" /> : "Confirm Payment"}
          </button>
        </div>
      </form>
    </ModalBase>
  );
};

// --- Modals & Helpers ---
const DeleteConfirmModal = ({ memberName, onClose, onConfirm }: { memberName: string, onClose: () => void, onConfirm: () => void }) => (
  <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
    <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-900 border border-gray-100 dark:border-gray-800" onClick={e => e.stopPropagation()}>
      <div className="flex flex-col items-center text-center">
        <div className="rounded-full bg-red-100 p-4 dark:bg-red-900/30 mb-4 ring-8 ring-red-50 dark:ring-red-900/10">
          <AlertTriangle className="h-8 w-8 text-red-600 dark:text-red-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">Delete Employee?</h2>
        <p className="mt-3 text-sm text-gray-500 dark:text-gray-400 leading-relaxed">
          Are you sure you want to permanently delete <span className="font-bold text-gray-900 dark:text-white">{memberName}</span>? This action will also revoke their login access and cannot be undone.
        </p>
      </div>
      <div className="mt-8 flex gap-3 w-full">
        <button type="button" onClick={onClose} className="flex-1 rounded-xl border border-gray-200 bg-white py-3 text-sm font-bold text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors">Cancel</button>
        <button type="button" onClick={onConfirm} className="flex-1 rounded-xl bg-red-600 py-3 text-sm font-bold text-white shadow-md hover:bg-red-700 transition-colors active:scale-[0.98]">Yes, Delete</button>
      </div>
    </div>
  </div>
);

const PasswordReAuthModal = ({ onSuccess, userEmail }: { onSuccess: () => void, userEmail: string }) => {
  const [password, setPassword] = useState("");
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) { setError("Password is required."); return; }
    setIsVerifying(true); setError("");
    try {
      const user = auth.currentUser;
      if (!user) throw new Error("User not found.");
      await reauthenticateWithCredential(user, EmailAuthProvider.credential(userEmail, password));
      onSuccess();
    } catch (err: any) { setError("Incorrect password. Please try again."); } finally { setIsVerifying(false); setPassword(""); }
  };

  return (
    <div className="flex h-[80vh] items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl border border-gray-100 dark:border-gray-800 dark:bg-gray-900 text-center">
        <div className="mx-auto rounded-full bg-blue-100 p-4 dark:bg-blue-900/30 w-fit ring-8 ring-blue-50 dark:ring-blue-900/10 mb-6">
          <Lock className="h-8 w-8 text-blue-600 dark:text-blue-400" />
        </div>
        <h2 className="text-2xl font-extrabold text-gray-900 dark:text-white">Secure Area</h2>
        <p className="mt-2 text-sm text-gray-500 dark:text-gray-400 leading-relaxed mb-8">
          HR data is highly sensitive. Please confirm your identity to continue.
        </p>
        <form onSubmit={handleSubmit} className="space-y-5 text-left">
          <FormInput label="Account Email" name="email" type="email" value={userEmail} disabled />
          <FormInput label="Password" name="password" type="password" value={password} onChange={(e: any) => setPassword(e.target.value)} required autoFocus />
          {error && <p className="text-sm font-bold text-red-600 bg-red-50 p-3 rounded-lg dark:bg-red-900/30 dark:text-red-400 text-center">{error}</p>}
          <button type="submit" disabled={isVerifying} className="w-full flex items-center justify-center rounded-xl bg-blue-600 py-3.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 disabled:opacity-50 transition-all active:scale-[0.98] mt-2">
            {isVerifying ? <Loader2 className="h-5 w-5 animate-spin" /> : "Unlock HR Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
};

const ModalBase = ({ title, onClose, children, size = 'md' }: { title: string, onClose: () => void, children: React.ReactNode, size?: 'sm'|'md'|'lg' }) => {
  const sizes = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={onClose}>
      <div className={cn("w-full rounded-2xl bg-white p-6 shadow-2xl dark:bg-gray-900 border border-gray-100 dark:border-gray-800 transition-all", sizes[size])} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-gray-100 dark:border-gray-800 pb-4 mb-5">
          <h2 className="text-xl font-extrabold text-gray-900 dark:text-white">{title}</h2>
          <button onClick={onClose} className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 transition-colors">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="max-h-[75vh] overflow-y-auto px-1 custom-scrollbar">
          {children}
        </div>
      </div>
    </div>
  );
};

const FormInput = ({ label, name, helpText, ...props }: any) => (
  <div>
    <label className="mb-1.5 block text-sm font-bold text-gray-900 dark:text-white">{label}</label>
    <input name={name} className="block w-full h-11 rounded-xl border border-gray-300 px-4 text-sm text-gray-900 shadow-sm transition-all focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white disabled:bg-gray-100 disabled:text-gray-500 dark:disabled:bg-gray-800/50" {...props} />
    {helpText && <p className="mt-1.5 text-xs text-gray-500">{helpText}</p>}
  </div>
);

const FormSelect = ({ label, name, children, ...props }: any) => (
  <div>
    <label className="mb-1.5 block text-sm font-bold text-gray-900 dark:text-white">{label}</label>
    <div className="relative">
      <select name={name} className="block w-full h-11 appearance-none rounded-xl border border-gray-300 px-4 pr-10 text-sm text-gray-900 shadow-sm transition-all focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none dark:border-gray-700 dark:bg-gray-800 dark:text-white cursor-pointer" {...props}>
        {children}
      </select>
      <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-4 text-gray-500">
        <ChevronDown className="h-4 w-4" />
      </div>
    </div>
  </div>
);

const Card = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={cn("rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900", className)}>{children}</div>
);
const LoadingSpinner = () => <div className="flex h-[50vh] w-full items-center justify-center"><Loader2 className="h-10 w-10 animate-spin text-blue-600" /></div>;
const ErrorDisplay = ({ error }: { error: Error }) => (
  <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-900/30 dark:bg-red-900/10 dark:text-red-400 mb-6">
    <AlertTriangle className="h-5 w-5 flex-shrink-0" />
    <p className="text-sm font-semibold">{error.message}</p>
  </div>
);
const TableEmptyState = ({ message }: { message: string }) => (
  <div className="py-16 flex flex-col items-center justify-center text-center">
    <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-full mb-4 ring-8 ring-gray-50/50 dark:ring-gray-800/20">
      <Users className="h-8 w-8 text-gray-400" />
    </div>
    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">No Records Found</h3>
    <p className="text-sm text-gray-500 dark:text-gray-400">{message}</p>
  </div>
);
const Pagination = ({ currentPage, hasMore, onPageChange }: any) => (
  <div className="mt-4 flex items-center justify-between">
    <button onClick={() => onPageChange(currentPage - 1)} disabled={currentPage <= 1} className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors">
      <ChevronLeft className="h-4 w-4" /> Previous
    </button>
    <span className="text-sm font-bold text-gray-500 dark:text-gray-400">Page {currentPage}</span>
    <button onClick={() => onPageChange(currentPage + 1)} disabled={!hasMore} className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-semibold text-gray-700 shadow-sm hover:bg-gray-50 disabled:opacity-50 dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700 transition-colors">
      Next <ChevronRight className="h-4 w-4" />
    </button>
  </div>
);