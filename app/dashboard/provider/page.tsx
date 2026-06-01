"use client";

import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { User, Mail, Shield, Calendar, Edit2, Check, X, Loader2, Plus, Trash2, Tag, MapPin, DollarSign, Briefcase, LogOut } from "lucide-react";

interface UserProfile {
  id: number;
  email: string;
  fullName: string;
  role: string;
  createdAt: string;
}

interface Service {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  location: string;
  status: string;
}

export default function ProviderDashboard() {
  const [activeTab, setActiveTab] = useState<"profile" | "services">("profile");
  const router = useRouter();

  const handleLogout = () => {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
    Cookies.remove("userRole");
    router.push("/login");
  };

  // Profile State
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editingField, setEditingField] = useState<keyof UserProfile | null>(null);
  const [editValue, setEditValue] = useState("");
  const [profileLoading, setProfileLoading] = useState(true);

  // Services State
  const [services, setServices] = useState<Service[]>([]);
  const [servicesLoading, setServicesLoading] = useState(false);
  
  // Service Form State
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingServiceId, setEditingServiceId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    category: "",
    location: ""
  });
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    try {
      const token = Cookies.get("accessToken");
      const response = await axios.get("http://localhost:3000/users/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setProfile(response.data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load profile.");
    } finally {
      setProfileLoading(false);
    }
  }, []);

  const fetchServices = useCallback(async () => {
    setServicesLoading(true);
    try {
      const token = Cookies.get("accessToken");
      const response = await axios.get("http://localhost:3000/services/my", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setServices(response.data);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load your services.");
    } finally {
      setServicesLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "profile") fetchProfile();
    if (activeTab === "services") fetchServices();
  }, [activeTab, fetchProfile, fetchServices]);

  // Profile Methods
  const handleEditProfile = (field: keyof UserProfile, currentValue: string) => {
    setEditingField(field);
    setEditValue(currentValue);
    setSuccessMsg(null);
    setError(null);
  };

  const handleSaveProfile = async (field: keyof UserProfile) => {
    if (!profile || editValue === profile[field]) {
      setEditingField(null);
      return;
    }
    setLoading(true);
    try {
      const token = Cookies.get("accessToken");
      await axios.patch("http://localhost:3000/users/me", { [field]: editValue }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuccessMsg(`Updated ${field} successfully.`);
      await fetchProfile();
      setEditingField(null);
    } catch (err: any) {
      setError(err.response?.data?.message || "Update failed.");
    } finally {
      setLoading(false);
    }
  };

  // Service Methods
  const handleOpenForm = (service?: Service) => {
    if (service) {
      setEditingServiceId(service.id);
      setFormData({
        title: service.title,
        description: service.description,
        price: service.price.toString(),
        category: service.category,
        location: service.location
      });
    } else {
      setEditingServiceId(null);
      setFormData({ title: "", description: "", price: "", category: "", location: "" });
    }
    setIsFormOpen(true);
    setError(null);
    setSuccessMsg(null);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const token = Cookies.get("accessToken");
      const payload = {
        ...formData,
        price: parseFloat(formData.price)
      };

      if (editingServiceId) {
        await axios.patch(`http://localhost:3000/services/${editingServiceId}`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSuccessMsg("Service updated successfully.");
      } else {
        await axios.post("http://localhost:3000/services", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setSuccessMsg("Service created successfully.");
      }
      setIsFormOpen(false);
      fetchServices();
    } catch (err: any) {
      setError(err.response?.data?.message || "Operation failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteService = async (id: number) => {
    if (!confirm("Are you sure you want to delete this service?")) return;
    setLoading(true);
    try {
      const token = Cookies.get("accessToken");
      await axios.delete(`http://localhost:3000/services/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSuccessMsg("Service deleted.");
      fetchServices();
    } catch (err: any) {
      setError(err.response?.data?.message || "Delete failed.");
    } finally {
      setLoading(false);
    }
  };

  const renderProfileField = (label: string, field: keyof UserProfile, icon: React.ReactNode, editable = true) => {
    if (!profile) return null;
    const isEditing = editingField === field;
    const value = profile[field] as string;

    return (
      <div className="flex items-center justify-between p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors">
        <div className="flex items-center space-x-4 flex-1">
          <div className="flex-shrink-0 w-10 h-10 rounded-full bg-indigo-50 flex items-center justify-center text-indigo-600">
            {icon}
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-gray-500">{label}</p>
            {isEditing ? (
              <input
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 text-black focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                autoFocus
              />
            ) : (
              <p className="mt-1 text-base font-semibold text-gray-900">
                {field === "createdAt" ? new Date(value).toLocaleDateString() : value}
              </p>
            )}
          </div>
        </div>
        {editable && (
          <div className="ml-4 flex items-center">
            {!isEditing ? (
              <button onClick={() => handleEditProfile(field, value)} className="p-2 text-gray-400 hover:text-indigo-600 transition-colors">
                <Edit2 className="w-5 h-5" />
              </button>
            ) : (
              <div className="flex space-x-2">
                <button onClick={() => handleSaveProfile(field)} disabled={loading} className="p-2 text-green-600">
                  {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Check className="w-5 h-5" />}
                </button>
                <button onClick={() => setEditingField(null)} disabled={loading} className="p-2 text-red-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8 text-black">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
          <h1 className="text-3xl font-extrabold text-gray-900">Provider Dashboard</h1>
          <div className="mt-4 md:mt-0 flex space-x-2">
            <button
              onClick={() => setActiveTab("profile")}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === "profile" ? "bg-indigo-600 text-white" : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"}`}
            >
              My Profile
            </button>
            <button
              onClick={() => setActiveTab("services")}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${activeTab === "services" ? "bg-indigo-600 text-white" : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"}`}
            >
              My Services
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
            <p className="text-sm text-red-700 font-medium">{error}</p>
          </div>
        )}

        {successMsg && (
          <div className="mb-6 bg-green-50 border-l-4 border-green-500 p-4 rounded-lg">
            <p className="text-sm text-green-700 font-medium">{successMsg}</p>
          </div>
        )}

        {activeTab === "profile" && (
          <div className="bg-white rounded-2xl shadow-xl shadow-indigo-100/30 overflow-hidden border border-gray-100 max-w-3xl mx-auto">
            {profileLoading ? (
              <div className="p-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>
            ) : (
              <>
                <div className="px-8 py-10 bg-gradient-to-r from-indigo-600 to-purple-600 flex justify-between items-start">
                  <div className="flex items-center space-x-5">
                    <div className="h-20 w-20 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm border-2 border-white/30">
                      <span className="text-3xl font-bold text-white uppercase">{profile?.fullName?.charAt(0)}</span>
                    </div>
                    <div className="text-white">
                      <h2 className="text-2xl font-bold">{profile?.fullName}</h2>
                      <p className="text-indigo-100 capitalize">{profile?.role}</p>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center text-indigo-600 bg-white hover:bg-gray-100 px-4 py-2 rounded-lg font-medium transition-colors text-sm shadow-sm"
                  >
                    <LogOut className="w-4 h-4 mr-2" /> Log Out
                  </button>
                </div>
                <div className="p-6">
                  {renderProfileField("Full Name", "fullName", <User className="w-5 h-5" />, true)}
                  {renderProfileField("Email Address", "email", <Mail className="w-5 h-5" />, true)}
                  {renderProfileField("Role", "role", <Shield className="w-5 h-5" />, false)}
                  {renderProfileField("Joined", "createdAt", <Calendar className="w-5 h-5" />, false)}
                </div>
              </>
            )}
          </div>
        )}

        {activeTab === "services" && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Manage Services</h2>
              <button
                onClick={() => handleOpenForm()}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg font-medium flex items-center transition-all shadow-md"
              >
                <Plus className="w-5 h-5 mr-1" /> Add Service
              </button>
            </div>

            {isFormOpen && (
              <div className="mb-8 bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
                <h3 className="text-xl font-bold mb-4">{editingServiceId ? "Edit Service" : "Create New Service"}</h3>
                <form onSubmit={handleSaveService} className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Title</label>
                      <input required minLength={5} type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Category</label>
                      <input required type="text" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Price ($)</label>
                      <input required min="1" step="0.01" type="number" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700">Location</label>
                      <input required type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500" />
                    </div>
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700">Description</label>
                      <textarea required minLength={20} rows={3} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="mt-1 block w-full border border-gray-300 rounded-md p-2 focus:ring-indigo-500 focus:border-indigo-500"></textarea>
                    </div>
                  </div>
                  <div className="flex justify-end space-x-3 pt-4">
                    <button type="button" onClick={() => setIsFormOpen(false)} className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50">Cancel</button>
                    <button type="submit" disabled={loading} className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 flex items-center">
                      {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />} Save
                    </button>
                  </div>
                </form>
              </div>
            )}

            {servicesLoading ? (
              <div className="py-12 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-indigo-600" /></div>
            ) : services.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
                <Briefcase className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900">No services found</h3>
                <p className="mt-1 text-gray-500">Get started by creating a new service.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {services.map((service) => (
                  <div key={service.id} className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <span className="bg-indigo-50 text-indigo-700 text-xs font-bold px-2.5 py-1 rounded-md uppercase">
                        {service.category}
                      </span>
                      <div className="flex space-x-2">
                        <button onClick={() => handleOpenForm(service)} className="text-gray-400 hover:text-indigo-600 transition-colors"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => handleDeleteService(service.id)} className="text-gray-400 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2 truncate">{service.title}</h3>
                    <p className="text-gray-500 text-sm line-clamp-2 mb-4">{service.description}</p>
                    <div className="border-t border-gray-100 pt-4 space-y-2">
                      <div className="flex items-center text-gray-700">
                        <DollarSign className="w-4 h-4 mr-2 text-gray-400" /> <span className="font-semibold">{service.price}</span>
                      </div>
                      <div className="flex items-center text-gray-700">
                        <MapPin className="w-4 h-4 mr-2 text-gray-400" /> <span className="text-sm">{service.location}</span>
                      </div>
                      <div className="flex items-center text-gray-700">
                        <Tag className="w-4 h-4 mr-2 text-gray-400" /> <span className="text-sm">Status: {service.status || 'ACTIVE'}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
