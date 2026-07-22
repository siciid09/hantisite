"use client";

import React, { useState, useEffect, useMemo } from 'react';
import { auth } from '@/lib/firebaseConfig';
import {
  Users,
  Search,
  Shield,
  Trash2,
  UserX,
  UserCheck,
  RefreshCw,
  X,
  Loader2,
  Building,
  Mail,
  Calendar,
  AlertCircle,
  ChevronRight,
  Filter
} from 'lucide-react';

interface SystemUser {
  id: string;
  uid: string;
  name: string;
  email: string;
  role: 'sadmin' | 'admin' | 'staff' | 'cashier';
  storeId?: string;
  storeName?: string;
  status: 'active' | 'banned' | 'suspended';
  createdAt?: string;
  lastLogin?: string;
}

async function fetchUsersApi(url: string, options: RequestInit = {}) {
  const user = auth.currentUser;
  if (!user) throw new Error("Not authenticated");

  const token = await user.getIdToken();
  const headers = new Headers(options.headers || {});
  headers.set('Authorization', `Bearer ${token}`);
  if (options.body) headers.set('Content-Type', 'application/json');

  const response = await fetch(url, { ...options, headers });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || `HTTP Error! Status: ${response.status}`);
  return data;
}

export default function UserManagement() {
  const [users, setUsers] = useState<SystemUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Search & Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  // Selection for Detail Modal
  const [selectedUser, setSelectedUser] = useState<SystemUser | null>(null);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Load Users from obfuscated endpoint
  const loadUsers = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchUsersApi('/api/usersnon');
      setUsers(data.users || []);
    } catch (err: any) {
      setError(err.message || "Failed to load user management data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // Filtered Users
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const term = searchTerm.toLowerCase();
      const matchesSearch = (u.name && u.name.toLowerCase().includes(term)) ||
                            (u.email && u.email.toLowerCase().includes(term)) ||
                            (u.storeId && u.storeId.toLowerCase().includes(term));
      const matchesRole = roleFilter === "all" || u.role === roleFilter;
      const matchesStatus = statusFilter === "all" || u.status === statusFilter;
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchTerm, roleFilter, statusFilter]);

  // Update Role
  const handleRoleChange = async (userId: string, newRole: string) => {
    setUpdatingId(userId);
    try {
      await fetchUsersApi('/api/usersnon', {
        method: 'PUT',
        body: JSON.stringify({
          action: 'updateRole',
          data: { userId, role: newRole }
        })
      });
      setUsers(prev => prev.map(u => u.id === userId ? { ...u, role: newRole as any } : u));
    } catch (err: any) {
      alert(`Role Update Failed: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  // Toggle Ban / Unban Status
  const handleToggleBan = async (userObj: SystemUser) => {
    const newStatus = userObj.status === 'banned' ? 'active' : 'banned';
    const actionText = newStatus === 'banned' ? 'ban' : 'unban';

    if (!window.confirm(`Are you sure you want to ${actionText} user: ${userObj.name || userObj.email}?`)) return;

    setUpdatingId(userObj.id);
    try {
      await fetchUsersApi('/api/usersnon', {
        method: 'PUT',
        body: JSON.stringify({
          action: 'toggleBanStatus',
          data: { userId: userObj.id, status: newStatus }
        })
      });
      setUsers(prev => prev.map(u => u.id === userObj.id ? { ...u, status: newStatus } : u));
    } catch (err: any) {
      alert(`Status Change Failed: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  // Delete User
  const handleDeleteUser = async (userObj: SystemUser) => {
    if (!window.confirm(`CRITICAL: Delete user ${userObj.email}? This action cannot be undone.`)) return;

    setUpdatingId(userObj.id);
    try {
      await fetchUsersApi(`/api/usersnon?id=${userObj.id}`, { method: 'DELETE' });
      setUsers(prev => prev.filter(u => u.id !== userObj.id));
      if (selectedUser?.id === userObj.id) setSelectedUser(null);
    } catch (err: any) {
      alert(`User Deletion Failed: ${err.message}`);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-gray-900 dark:text-white">User Administration</h2>
          <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
            Control accounts, change security roles, or restrict access across tenants.
          </p>
        </div>

        <button
          onClick={loadUsers}
          className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 shadow-sm ring-1 ring-gray-900/5 hover:bg-gray-50 dark:bg-gray-800 dark:text-gray-200 dark:ring-white/10"
        >
          <RefreshCw className="h-4 w-4" /> Refresh Users
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col gap-4 rounded-2xl border border-gray-200/60 bg-white p-4 shadow-sm ring-1 ring-gray-900/5 dark:border-gray-700/60 dark:bg-gray-800/90 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, email, or Store ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full rounded-xl border-0 bg-gray-50 py-2.5 pl-10 pr-4 text-sm text-gray-900 ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600 dark:bg-gray-900/50 dark:text-white dark:ring-gray-700"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-400" />
            <span className="text-xs font-semibold text-gray-500">Role:</span>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="rounded-xl border-0 bg-gray-50 py-2 px-3 text-sm font-medium text-gray-700 ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600 dark:bg-gray-900/50 dark:text-gray-200 dark:ring-gray-700"
            >
              <option value="all">All Roles</option>
              <option value="admin">Store Admin</option>
              <option value="staff">Staff</option>
              <option value="cashier">Cashier</option>
              <option value="sadmin">Super Admin</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-gray-500">Status:</span>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border-0 bg-gray-50 py-2 px-3 text-sm font-medium text-gray-700 ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600 dark:bg-gray-900/50 dark:text-gray-200 dark:ring-gray-700"
            >
              <option value="all">All Statuses</option>
              <option value="active">Active</option>
              <option value="banned">Banned</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading & Error States */}
      {loading && (
        <div className="flex min-h-[40vh] items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700 dark:border-red-900/50 dark:bg-red-900/20 dark:text-red-400">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span className="text-sm font-medium">{error}</span>
        </div>
      )}

      {/* Users Data Table */}
      {!loading && !error && (
        <div className="overflow-hidden rounded-2xl border border-gray-200/60 bg-white shadow-sm ring-1 ring-gray-900/5 dark:border-gray-700/60 dark:bg-gray-800">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-gray-600 dark:text-gray-300">
              <thead className="bg-gray-50 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:bg-gray-900/50 dark:text-gray-400">
                <tr>
                  <th className="px-6 py-4">User Details</th>
                  <th className="px-6 py-4">Store Reference</th>
                  <th className="px-6 py-4">Access Role</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700/50">
                {filteredUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-gray-50/80 dark:hover:bg-gray-700/50">
                    
                    {/* User Profile */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-tr from-blue-600 to-indigo-500 font-bold text-white shadow-sm">
                          {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                        </div>
                        <div>
                          <div className="font-bold text-gray-900 dark:text-white">{u.name || "Unnamed User"}</div>
                          <div className="text-xs text-gray-500">{u.email}</div>
                        </div>
                      </div>
                    </td>

                    {/* Store ID */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 font-mono text-xs text-gray-600 dark:text-gray-300">
                        <Building className="h-3.5 w-3.5 text-gray-400" />
                        {u.storeId || "Global / N/A"}
                      </div>
                    </td>

                    {/* Role Selector */}
                    <td className="px-6 py-4">
                      {updatingId === u.id ? (
                        <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                      ) : (
                        <select
                          value={u.role || "staff"}
                          onChange={(e) => handleRoleChange(u.id, e.target.value)}
                          className="rounded-lg border-0 bg-gray-100 py-1 px-2.5 text-xs font-bold uppercase tracking-wide text-gray-800 ring-1 ring-inset ring-gray-200 focus:ring-2 focus:ring-blue-600 dark:bg-gray-900 dark:text-gray-200 dark:ring-gray-700"
                        >
                          <option value="admin">Admin</option>
                          <option value="staff">Staff</option>
                          <option value="cashier">Cashier</option>
                          <option value="sadmin">Super Admin</option>
                        </select>
                      )}
                    </td>

                    {/* Status Badge */}
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        u.status === 'banned' 
                          ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' 
                          : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                      }`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${u.status === 'banned' ? 'bg-red-600' : 'bg-emerald-600'}`} />
                        {u.status === 'banned' ? 'Banned' : 'Active'}
                      </span>
                    </td>

                    {/* Quick Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleToggleBan(u)}
                          className={`rounded-lg p-2 text-xs font-semibold transition-colors ${
                            u.status === 'banned'
                              ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100 dark:bg-emerald-950/30'
                              : 'bg-amber-50 text-amber-600 hover:bg-amber-100 dark:bg-amber-950/30'
                          }`}
                          title={u.status === 'banned' ? "Unban User" : "Ban User"}
                        >
                          {u.status === 'banned' ? <UserCheck className="h-4 w-4" /> : <UserX className="h-4 w-4" />}
                        </button>

                        <button
                          onClick={() => handleDeleteUser(u)}
                          className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-900/50"
                          title="Delete Account"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))}

                {filteredUsers.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-sm text-gray-500">
                      No users match your criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}