"use client";

import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { Users, Briefcase, FileCheck, Search, Trash2, Edit2, Shield, AlertTriangle, Loader2, Check, X, LogOut } from "lucide-react";

interface User {
  id: number;
  fullName: string;
  email: string;
  role: string;
  createdAt: string;
  providerProfile?: {
    id: number;
    businessName: string;
    description: string;
    accountStatus: string;
  } | null;
}

interface Service {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  status: string;
}

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<"users" | "services" | "providers">("users");
  const router = useRouter();

  const handleLogout = () => {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
    Cookies.remove("userRole");
    router.push("/login");
  };

  const [users, setUsers] = useState<User[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [pendingProviders, setPendingProviders] = useState<User[]>([]);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState("");

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const token = Cookies.get("accessToken");
      const res = await axios.get("http://localhost:3000/admin/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setUsers(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch users");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchServices = useCallback(async () => {
    try {
      setLoading(true);
      const token = Cookies.get("accessToken");
      const res = await axios.get("http://localhost:3000/admin/services", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setServices(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch services");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchPendingProviders = useCallback(async () => {
    try {
      setLoading(true);
      const token = Cookies.get("accessToken");
      const res = await axios.get("http://localhost:3000/admin/providers/pending", {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPendingProviders(res.data);
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to fetch pending providers");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "users") fetchUsers();
    else if (activeTab === "services") fetchServices();
    else if (activeTab === "providers") fetchPendingProviders();
    setSearchQuery("");
    setError(null);
    setSuccess(null);
  }, [activeTab, fetchUsers, fetchServices, fetchPendingProviders]);

  const handleDeleteUser = async (id: number) => {
    if (!confirm("Are you sure you want to delete this user?")) return;
    try {
      const token = Cookies.get("accessToken");
      await axios.delete(`http://localhost:3000/admin/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess("User deleted successfully.");
      fetchUsers();
    } catch (err: any) {
      setError(err.response?.data?.message || "Delete user failed");
    }
  };

  const handleUpdateRole = async (id: number, newRole: string) => {
    if (!confirm(`Change role to ${newRole}?`)) return;
    try {
      const token = Cookies.get("accessToken");
      await axios.patch(`http://localhost:3000/admin/users/${id}/role`, { role: newRole }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess("User role updated successfully.");
      fetchUsers();
    } catch (err: any) {
      setError(err.response?.data?.message || "Update role failed");
    }
  };

  const handleDeleteService = async (id: number) => {
    if (!confirm("Are you sure you want to delete this service?")) return;
    try {
      const token = Cookies.get("accessToken");
      await axios.delete(`http://localhost:3000/admin/services/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess("Service deleted successfully.");
      fetchServices();
    } catch (err: any) {
      setError(err.response?.data?.message || "Delete service failed");
    }
  };

  const handleUpdateProviderStatus = async (id: number, status: string) => {
    try {
      const token = Cookies.get("accessToken");
      await axios.patch(`http://localhost:3000/admin/providers/${id}/status`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setSuccess(`Provider status updated to ${status}.`);
      fetchPendingProviders();
    } catch (err: any) {
      setError(err.response?.data?.message || "Update status failed");
    }
  };

  const filteredUsers = users.filter(u => 
    u.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const filteredServices = services.filter(s => 
    s.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 text-black">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center">
            <div className="p-3 bg-indigo-100 text-indigo-700 rounded-xl mr-4">
              <Shield className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-gray-900">Admin Dashboard</h1>
              <p className="text-gray-500 font-medium mt-1">Manage users, services, and approvals</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={handleLogout}
              className="flex items-center text-red-600 bg-red-50 hover:bg-red-100 px-4 py-2.5 rounded-xl font-bold transition-all shadow-sm"
            >
              <LogOut className="w-5 h-5 mr-2" /> Log Out
            </button>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row md:items-center bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex flex-wrap gap-2 w-full">
            <button
              onClick={() => setActiveTab("users")}
              className={`px-4 py-2.5 rounded-xl font-semibold flex items-center transition-all ${activeTab === "users" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
            >
              <Users className="w-5 h-5 mr-2" /> Users
            </button>
            <button
              onClick={() => setActiveTab("services")}
              className={`px-4 py-2.5 rounded-xl font-semibold flex items-center transition-all ${activeTab === "services" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
            >
              <Briefcase className="w-5 h-5 mr-2" /> Services
            </button>
            <button
              onClick={() => setActiveTab("providers")}
              className={`px-4 py-2.5 rounded-xl font-semibold flex items-center transition-all ${activeTab === "providers" ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/20" : "bg-gray-100 text-gray-600 hover:bg-gray-200"}`}
            >
              <FileCheck className="w-5 h-5 mr-2" /> Approvals
            </button>
          </div>
        </div>

        {/* Notifications */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex items-start">
            <AlertTriangle className="text-red-500 w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-red-700 font-medium">{error}</p>
          </div>
        )}
        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-xl flex items-start">
            <Check className="text-green-500 w-5 h-5 mr-3 mt-0.5 flex-shrink-0" />
            <p className="text-sm text-green-700 font-medium">{success}</p>
          </div>
        )}

        {/* Main Content Area */}
        <div className="bg-white rounded-3xl shadow-xl shadow-gray-200/50 border border-gray-100 overflow-hidden">
          
          {/* Tab: Users */}
          {activeTab === "users" && (
            <div>
              <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50/50">
                <h2 className="text-xl font-bold text-gray-900">User Management</h2>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 w-full sm:w-64"
                  />
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">User</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Role</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Joined</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {loading ? (
                      <tr><td colSpan={4} className="py-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600" /></td></tr>
                    ) : filteredUsers.length === 0 ? (
                      <tr><td colSpan={4} className="py-12 text-center text-gray-500">No users found.</td></tr>
                    ) : (
                      filteredUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="h-10 w-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold uppercase flex-shrink-0">
                                {user.fullName.charAt(0)}
                              </div>
                              <div className="ml-4">
                                <div className="text-sm font-bold text-gray-900">{user.fullName}</div>
                                <div className="text-sm text-gray-500">{user.email}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <select
                              value={user.role}
                              onChange={(e) => handleUpdateRole(user.id, e.target.value)}
                              className="text-sm rounded-lg border-gray-300 focus:ring-indigo-500 focus:border-indigo-500 font-medium"
                            >
                              <option value="customer">Customer</option>
                              <option value="provider">Provider</option>
                              <option value="admin">Admin</option>
                            </select>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {new Date(user.createdAt).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button onClick={() => handleDeleteUser(user.id)} className="text-red-500 hover:text-red-700 p-2 bg-red-50 hover:bg-red-100 rounded-lg transition-colors inline-flex items-center">
                              <Trash2 className="w-4 h-4 mr-1" /> Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab: Services */}
          {activeTab === "services" && (
            <div>
              <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gray-50/50">
                <h2 className="text-xl font-bold text-gray-900">Service Management</h2>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search services..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 w-full sm:w-64"
                  />
                </div>
              </div>
              
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Service</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Category</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Price</th>
                      <th className="px-6 py-4 text-left text-xs font-bold text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-6 py-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {loading ? (
                      <tr><td colSpan={5} className="py-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600" /></td></tr>
                    ) : filteredServices.length === 0 ? (
                      <tr><td colSpan={5} className="py-12 text-center text-gray-500">No services found.</td></tr>
                    ) : (
                      filteredServices.map((service) => (
                        <tr key={service.id} className="hover:bg-gray-50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="text-sm font-bold text-gray-900 truncate max-w-xs">{service.title}</div>
                            <div className="text-xs text-gray-500 truncate max-w-xs">{service.description}</div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full bg-indigo-100 text-indigo-800">
                              {service.category}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                            ${service.price}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {service.status || 'ACTIVE'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                            <button onClick={() => handleDeleteService(service.id)} className="text-red-500 hover:text-red-700 p-2 bg-red-50 hover:bg-red-100 rounded-lg transition-colors inline-flex items-center">
                              <Trash2 className="w-4 h-4 mr-1" /> Delete
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Tab: Approvals */}
          {activeTab === "providers" && (
            <div>
              <div className="p-6 border-b border-gray-100 bg-gray-50/50">
                <h2 className="text-xl font-bold text-gray-900">Pending Provider Registrations</h2>
                <p className="text-sm text-gray-500 mt-1">Review and approve new service providers</p>
              </div>
              
              <div className="p-6">
                {loading ? (
                  <div className="py-12 text-center"><Loader2 className="w-8 h-8 animate-spin mx-auto text-indigo-600" /></div>
                ) : pendingProviders.length === 0 ? (
                  <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-200 border-dashed">
                    <FileCheck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-gray-900">No pending approvals</h3>
                    <p className="text-gray-500">All provider applications have been processed.</p>
                  </div>
                ) : (
                  <div className="grid gap-6 md:grid-cols-2">
                    {pendingProviders.map((provider) => (
                      <div key={provider.id} className="border border-gray-200 rounded-2xl p-6 hover:shadow-lg transition-shadow bg-white">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center">
                            <div className="h-12 w-12 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold uppercase text-xl">
                              {provider.fullName.charAt(0)}
                            </div>
                            <div className="ml-4">
                              <h3 className="text-lg font-bold text-gray-900">{provider.fullName}</h3>
                              <p className="text-sm text-gray-500">{provider.email}</p>
                            </div>
                          </div>
                          <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-3 py-1 rounded-full uppercase">
                            Pending
                          </span>
                        </div>
                        
                        <div className="bg-gray-50 p-4 rounded-xl mb-6 border border-gray-100">
                          <p className="text-sm font-bold text-gray-700 mb-1">Business Information</p>
                          <p className="text-sm text-gray-900 font-medium">{provider.providerProfile?.businessName || "Not provided"}</p>
                          <p className="text-sm text-gray-500 mt-2 line-clamp-3">{provider.providerProfile?.description || "No description"}</p>
                        </div>
                        
                        <div className="flex gap-3">
                          <button 
                            onClick={() => handleUpdateProviderStatus(provider.id, 'active')}
                            className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-bold flex items-center justify-center transition-colors"
                          >
                            <Check className="w-4 h-4 mr-2" /> Approve
                          </button>
                          <button 
                            onClick={() => handleUpdateProviderStatus(provider.id, 'banned')}
                            className="flex-1 bg-red-100 hover:bg-red-200 text-red-700 py-2.5 rounded-xl font-bold flex items-center justify-center transition-colors"
                          >
                            <X className="w-4 h-4 mr-2" /> Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
