"use client";

import React, { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Cookies from "js-cookie";
import { ShieldCheck, Mail, Lock, User, Briefcase, Tag, Phone, ArrowRight } from "lucide-react";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [isProvider, setIsProvider] = useState(false);
  const [businessName, setBusinessName] = useState("");
  const [serviceCategory, setServiceCategory] = useState("");
  const [phone, setPhone] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const payload: any = {
        email,
        password,
        fullName,
        role: isProvider ? "provider" : "customer",
      };

      if (isProvider) {
        payload.providerProfile = {
          businessName,
          serviceCategory,
          phone,
        };
      }

      const response = await axios.post("http://localhost:3000/auth/register", payload);

      const { user, tokens } = response.data;
      const userRole = user?.role;
      if (tokens) {
        for (const [key, value] of Object.entries(tokens)) {
          if (typeof value === "string") {
            Cookies.set(key, value, { secure: false, sameSite: "Lax" });
          }
        }
      }
      if (userRole) {
        Cookies.set("userRole", userRole, { secure: false, sameSite: "Lax" });
      }

      if (userRole === "admin") {
        router.push("/dashboard/admin");
      } else if (userRole === "customer") {
        router.push("/dashboard/customer");
      } else if (userRole === "provider") {
        router.push("/dashboard/provider");
      } else {
        router.push("/dashboard");
      }
    } catch (err: any) {
      let errorMessage = "Failed to register. Please try again.";
      if (err.response?.data?.message) {
        const msg = err.response.data.message;
        errorMessage = Array.isArray(msg) ? msg[0] : msg;
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 selection:bg-indigo-500 selection:text-white">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="flex justify-center">
          <Link href="/">
            <div className="w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/20 cursor-pointer">
              <ShieldCheck className="text-white w-10 h-10" />
            </div>
          </Link>
        </div>
        <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900 tracking-tight">
          Create your account
        </h2>
        <p className="mt-2 text-center text-sm text-gray-600">
          Already have an account?{" "}
          <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-500 transition-colors">
            Sign in
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-4 shadow-2xl shadow-indigo-100 sm:rounded-3xl sm:px-10 border border-gray-100">
          <form className="space-y-6" onSubmit={handleRegister}>
            {error && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg">
                <p className="text-sm text-red-700 font-medium">{error}</p>
              </div>
            )}

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              {/* Full Name */}
              <div className="md:col-span-2">
                <label htmlFor="fullName" className="block text-sm font-semibold text-gray-700">
                  Full Name
                </label>
                <div className="mt-2 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all bg-gray-50 focus:bg-white focus:shadow-md focus:shadow-indigo-500/10 text-black"
                    placeholder="John Doe"
                  />
                </div>
              </div>

              {/* Email */}
              <div className="md:col-span-2">
                <label htmlFor="email" className="block text-sm font-semibold text-gray-700">
                  Email address
                </label>
                <div className="mt-2 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all bg-gray-50 focus:bg-white focus:shadow-md focus:shadow-indigo-500/10 text-black"
                    placeholder="you@example.com"
                  />
                </div>
              </div>

              {/* Password */}
              <div className="md:col-span-2">
                <label htmlFor="password" className="block text-sm font-semibold text-gray-700">
                  Password
                </label>
                <div className="mt-2 relative rounded-md shadow-sm">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all bg-gray-50 focus:bg-white focus:shadow-md focus:shadow-indigo-500/10 text-black"
                    placeholder="••••••••"
                  />
                </div>
                <p className="mt-2 text-xs text-gray-500">
                  Must contain 8+ characters, a number, a capital letter, and a special character.
                </p>
              </div>
            </div>

            <hr className="border-gray-100" />

            {/* Provider Checkbox */}
            <div className="bg-indigo-50 rounded-2xl p-5 border border-indigo-100">
              <div className="flex items-start">
                <div className="flex items-center h-5">
                  <input
                    id="isProvider"
                    name="isProvider"
                    type="checkbox"
                    checked={isProvider}
                    onChange={(e) => setIsProvider(e.target.checked)}
                    className="focus:ring-indigo-500 h-5 w-5 text-indigo-600 border-gray-300 rounded transition-colors cursor-pointer"
                  />
                </div>
                <div className="ml-3 text-sm">
                  <label htmlFor="isProvider" className="font-bold text-indigo-900 cursor-pointer">
                    Do you want to register as a provider?
                  </label>
                  <p className="text-indigo-700 mt-1">
                    Check this if you plan to offer services on the platform.
                  </p>
                </div>
              </div>

              {/* Provider Fields */}
              <div className={`mt-6 space-y-5 transition-all duration-300 ${isProvider ? "opacity-100 h-auto" : "opacity-50 pointer-events-none"}`}>
                
                <div>
                  <label htmlFor="businessName" className="block text-sm font-semibold text-gray-700">
                    Business Name
                  </label>
                  <div className="mt-2 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Briefcase className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="businessName"
                      name="businessName"
                      type="text"
                      disabled={!isProvider}
                      required={isProvider}
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all bg-white focus:shadow-md focus:shadow-indigo-500/10 text-black disabled:bg-gray-100 disabled:text-gray-400"
                      placeholder="Acme Services"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="serviceCategory" className="block text-sm font-semibold text-gray-700">
                    Service Category
                  </label>
                  <div className="mt-2 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Tag className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="serviceCategory"
                      name="serviceCategory"
                      type="text"
                      disabled={!isProvider}
                      required={isProvider}
                      value={serviceCategory}
                      onChange={(e) => setServiceCategory(e.target.value)}
                      className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all bg-white focus:shadow-md focus:shadow-indigo-500/10 text-black disabled:bg-gray-100 disabled:text-gray-400"
                      placeholder="e.g. Plumbing, Cleaning"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-gray-700">
                    Phone Number
                  </label>
                  <div className="mt-2 relative rounded-md shadow-sm">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Phone className="h-5 w-5 text-gray-400" />
                    </div>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      disabled={!isProvider}
                      required={isProvider}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="block w-full pl-10 pr-3 py-3 border border-gray-200 rounded-xl focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition-all bg-white focus:shadow-md focus:shadow-indigo-500/10 text-black disabled:bg-gray-100 disabled:text-gray-400"
                      placeholder="+1234567890"
                    />
                  </div>
                </div>

              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="w-full flex justify-center items-center py-3.5 px-4 border border-transparent rounded-xl shadow-sm text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all disabled:opacity-70 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0 hover:shadow-lg hover:shadow-indigo-600/30"
              >
                {loading ? "Creating account..." : "Register"}
                {!loading && <ArrowRight className="ml-2 w-4 h-4" />}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
