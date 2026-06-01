import React from "react";
import { cookies } from "next/headers";
import { ShieldCheck, Key } from "lucide-react";

export default async function DashboardPage() {
  const cookieStore = await cookies();
  const allCookies = cookieStore.getAll();
  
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
              <span className="font-bold text-2xl tracking-tight text-gray-900">LocalPro Dashboard</span>
            </div>
            <div className="flex items-center space-x-6">
              <span className="text-sm font-medium text-gray-500 bg-gray-100 px-3 py-1 rounded-full border border-gray-200">
                Secure Area
              </span>
            </div>
          </div>
        </div>
      </nav>

      {/* Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-3xl shadow-xl shadow-indigo-100/50 border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 px-8 py-10 text-white">
            <h1 className="text-3xl font-bold mb-2">Welcome Back!</h1>
            <p className="text-indigo-100">Here are your active session tokens securely stored in cookies.</p>
          </div>
          
          <div className="p-8">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center">
              <Key className="w-5 h-5 mr-2 text-indigo-600" /> Session Tokens
            </h2>
            
            <div className="space-y-6">
              {allCookies.length === 0 ? (
                <div className="bg-gray-50 p-6 rounded-2xl text-gray-500 text-center border border-gray-200">
                  <p className="font-medium text-gray-600">No cookies found.</p>
                  <p className="text-sm mt-1">Please log in to obtain session tokens.</p>
                </div>
              ) : (
                <div className="grid gap-6">
                  {allCookies.map((cookie) => (
                    <div key={cookie.name} className="bg-gray-50 p-6 rounded-2xl border border-gray-100 hover:shadow-md transition-shadow">
                      <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-3">
                        Cookie: {cookie.name}
                      </h3>
                      <div className="bg-white p-4 rounded-xl border border-gray-200 overflow-x-auto shadow-inner">
                        <code className="text-sm text-indigo-600 break-all whitespace-pre-wrap font-mono block min-w-full">
                          {cookie.value}
                        </code>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
