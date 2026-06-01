"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import axios from "axios";
import Cookies from "js-cookie";
import { Search, MapPin, Tag, ArrowRight, ShieldCheck, User } from "lucide-react";

interface Service {
  id: number;
  title: string;
  description: string;
  price: number;
  category: string;
  location: string;
  status: string;
}

export default function Home() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);

  useEffect(() => {
    const token = Cookies.get("accessToken");
    const role = Cookies.get("userRole");
    if (token) {
      setIsLoggedIn(true);
      setUserRole(role || "customer");
    }
    const fetchServices = async () => {
      try {
        const response = await axios.get("http://localhost:3000/services");
        setServices(response.data);
      } catch (error) {
        console.error("Failed to fetch services:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Navbar */}
      <nav className="sticky top-0 z-50 w-full backdrop-blur-lg bg-white/70 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-2 cursor-pointer">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-600/20">
                <ShieldCheck className="text-white w-6 h-6" />
              </div>
              <span className="font-bold text-2xl tracking-tight text-gray-900">LocalPro</span>
            </div>
            <div className="flex items-center space-x-6">
              <a href="#" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">Services</a>
              <a href="#" className="text-gray-600 hover:text-indigo-600 font-medium transition-colors">How it works</a>
              {isLoggedIn ? (
                <Link href={`/dashboard/${userRole}`} className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-full font-medium transition-all shadow-lg shadow-indigo-600/30 flex items-center">
                  <User className="w-4 h-4 mr-2" />
                  Profile
                </Link>
              ) : (
                <>
                  <Link href="/login" className="text-indigo-600 bg-indigo-50 hover:bg-indigo-100 px-6 py-2.5 rounded-full font-medium transition-all">
                    Login
                  </Link>
                  <Link href="/register" className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2.5 rounded-full font-medium transition-all shadow-lg shadow-indigo-600/30 hover:shadow-indigo-600/50 hover:-translate-y-0.5 active:translate-y-0 inline-block text-center">
                    Register
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 lg:pt-48 lg:pb-32 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-indigo-100 via-white to-white -z-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative text-center">
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight text-gray-900 mb-8 max-w-4xl mx-auto leading-tight">
            Find the right <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">professional</span> for any job.
          </h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-12">
            Connect with trusted local experts. From home repair to personal coaching, get things done with confidence.
          </p>
          
          <div className="max-w-2xl mx-auto bg-white p-2 rounded-full shadow-2xl shadow-indigo-100 border border-gray-100 flex items-center">
            <div className="flex-1 flex items-center pl-6 border-r border-gray-100">
              <Search className="text-gray-400 w-5 h-5 mr-3" />
              <input type="text" placeholder="What do you need help with?" className="w-full py-3 focus:outline-none text-black bg-transparent" />
            </div>
            <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-full font-bold transition-all shadow-lg shadow-indigo-600/30 ml-2 whitespace-nowrap">
              Search
            </button>
          </div>
        </div>
      </section>

      {/* Services Grid Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-4">Featured Services</h2>
              <p className="text-lg text-gray-500">Discover top-rated services in your area</p>
            </div>
            <button className="hidden md:flex items-center text-indigo-600 font-semibold hover:text-indigo-700 transition-colors">
              View all services <ArrowRight className="ml-2 w-5 h-5" />
            </button>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse bg-gray-100 rounded-3xl h-80 w-full" />
              ))}
            </div>
          ) : services.length === 0 ? (
            <div className="text-center py-20 bg-gray-50 rounded-3xl border border-gray-100">
              <div className="w-20 h-20 bg-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                <Search className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No services found</h3>
              <p className="text-gray-500">Check back later for new offerings.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {services.map((service) => (
                <div key={service.id} className="group relative bg-white border border-gray-100 rounded-3xl p-6 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all duration-300 hover:-translate-y-1">
                  <div className="absolute top-6 right-6">
                    <span className="bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                      {service.category}
                    </span>
                  </div>
                  
                  <div className="w-14 h-14 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-2xl flex items-center justify-center mb-6">
                    <Tag className="text-indigo-600 w-6 h-6" />
                  </div>
                  
                  <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-indigo-600 transition-colors">
                    {service.title}
                  </h3>
                  
                  <p className="text-gray-500 line-clamp-2 mb-6">
                    {service.description}
                  </p>
                  
                  <div className="pt-6 border-t border-gray-100 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-400 mb-1">Starting at</p>
                      <p className="text-2xl font-black text-gray-900">${Number(service.price).toFixed(2)}</p>
                    </div>
                    
                    <div className="flex items-center text-gray-500 bg-gray-50 px-3 py-1.5 rounded-lg">
                      <MapPin className="w-4 h-4 mr-1.5" />
                      <span className="text-sm font-medium">{service.location}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
      
      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <ShieldCheck className="text-indigo-400 w-8 h-8" />
            <span className="font-bold text-2xl tracking-tight">LocalPro</span>
          </div>
          <p className="text-gray-400 text-sm">© 2026 Local Service Provider. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
