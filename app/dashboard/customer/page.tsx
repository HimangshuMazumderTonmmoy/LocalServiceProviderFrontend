"use client";

import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";
import { User, Mail, Shield, Calendar, Edit2, Check, X, Loader2, LogOut } from "lucide-react";

interface UserProfile {
  id: number;
  email: string;
  fullName: string;
  role: string;
  createdAt: string;
  updatedAt: string;
}

export default function CustomerProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Editing state
  const [editingField, setEditingField] = useState<keyof UserProfile | null>(null);
  const [editValue, setEditValue] = useState("");
  const [saving, setSaving] = useState(false);

  const router = useRouter();

  const handleLogout = () => {
    Cookies.remove("accessToken");
    Cookies.remove("refreshToken");
    Cookies.remove("userRole");
    router.push("/login");
  };

  const fetchProfile = useCallback(async () => {
    try {
      const token = Cookies.get("accessToken");
      const response = await axios.get("http://localhost:3000/users/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setProfile(response.data);
      setError(null);
    } catch (err: any) {
      console.error(err);
      setError("Failed to load profile data.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleEditClick = (field: keyof UserProfile, currentValue: string) => {
    setEditingField(field);
    setEditValue(currentValue);
    setSuccessMsg(null);
    setError(null);
  };

  const handleCancelEdit = () => {
    setEditingField(null);
    setEditValue("");
  };

  const handleSaveEdit = async (field: keyof UserProfile) => {
    if (!profile) return;
    if (editValue === profile[field]) {
      handleCancelEdit();
      return;
    }

    setSaving(true);
    setError(null);
    setSuccessMsg(null);

    try {
      const token = Cookies.get("accessToken");
      await axios.patch(
        "http://localhost:3000/users/me",
        { [field]: editValue },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      
      setSuccessMsg(`Successfully updated ${field}.`);
      await fetchProfile();
      setEditingField(null);
    } catch (err: any) {
      console.error(err);
      setError(err.response?.data?.message || `Failed to update ${field}.`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  if (error && !profile) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="text-red-500 font-medium">{error}</div>
      </div>
    );
  }

  if (!profile) return null;

  const renderEditableField = (
    label: string,
    field: keyof UserProfile,
    icon: React.ReactNode,
    editable = true
  ) => {
    const isEditing = editingField === field;
    const value = profile[field] as string;

    return (
      <div className="flex items-center justify-between p-4 border-b border-gray-100 last:border-0 hover:bg-gray-50 transition-colors rounded-xl">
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
                className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm text-black"
                autoFocus
              />
            ) : (
              <p className="mt-1 text-base font-semibold text-gray-900 truncate">
                {field === "createdAt"
                  ? new Date(value).toLocaleDateString()
                  : value}
              </p>
            )}
          </div>
        </div>
        <div className="ml-4 flex items-center space-x-2">
          {editable && !isEditing && (
            <button
              onClick={() => handleEditClick(field, value)}
              className="p-2 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-full transition-colors"
              title={`Edit ${label}`}
            >
              <Edit2 className="w-5 h-5" />
            </button>
          )}
          {isEditing && (
            <>
              <button
                onClick={() => handleSaveEdit(field)}
                disabled={saving}
                className="p-2 text-green-600 hover:bg-green-50 rounded-full transition-colors disabled:opacity-50"
                title="Save"
              >
                {saving ? (
                  <Loader2 className="w-5 h-5 animate-spin" />
                ) : (
                  <Check className="w-5 h-5" />
                )}
              </button>
              <button
                onClick={handleCancelEdit}
                disabled={saving}
                className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors disabled:opacity-50"
                title="Cancel"
              >
                <X className="w-5 h-5" />
              </button>
            </>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 text-black">
      <div className="max-w-3xl mx-auto space-y-8">
        <div className="bg-white rounded-3xl shadow-xl shadow-indigo-100/50 overflow-hidden border border-gray-100">
          <div className="px-8 py-10 bg-indigo-600 flex justify-between items-start">
            <div className="flex items-center space-x-5">
              <div className="h-24 w-24 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm border-2 border-white/30">
                <span className="text-4xl font-bold text-white uppercase">
                  {profile.fullName.charAt(0)}
                </span>
              </div>
              <div className="text-white">
                <h1 className="text-3xl font-extrabold tracking-tight">
                  {profile.fullName}
                </h1>
                <p className="text-indigo-100 font-medium mt-1 capitalize">
                  {profile.role} Profile
                </p>
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="flex items-center text-white bg-indigo-700 hover:bg-indigo-800 px-4 py-2 rounded-lg font-medium transition-colors text-sm shadow-sm"
            >
              <LogOut className="w-4 h-4 mr-2" /> Log Out
            </button>
          </div>

          <div className="p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6">
              Personal Information
            </h2>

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

            <div className="space-y-2">
              {renderEditableField("Full Name", "fullName", <User className="w-5 h-5" />, true)}
              {renderEditableField("Email Address", "email", <Mail className="w-5 h-5" />, true)}
              {renderEditableField("Account Type", "role", <Shield className="w-5 h-5" />, false)}
              {renderEditableField("Member Since", "createdAt", <Calendar className="w-5 h-5" />, false)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
