"use client";

import { X, Bell, LayoutDashboard, Users, Activity, Settings, FileBarChart, Globe, LogOut } from "lucide-react";
import Link from "next/link";
import { useEffect } from "react";

interface NavigationDrawerProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function NavigationDrawer({ isOpen, onClose }: NavigationDrawerProps) {
  
  // Close drawer on escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop overlay */}
      <div 
        className="fixed inset-0 bg-slate-900/50 z-40 transition-opacity backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer */}
      <div className="fixed inset-y-0 left-0 z-50 w-80 bg-blue-50 shadow-2xl transform transition-transform duration-300 ease-in-out flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between p-6 pb-4">
          <h1 className="text-xl font-bold text-slate-900">Ekub Management</h1>
          <button 
            onClick={onClose}
            className="p-2 -mr-2 text-slate-500 hover:text-slate-800 hover:bg-blue-100 rounded-full transition-colors"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Admin Profile Card */}
        <div className="px-6 mb-6">
          <div className="bg-white p-4 rounded-xl shadow-sm border border-blue-100 flex items-center gap-4 relative">
            <div className="w-12 h-12 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold text-lg shadow-sm">
              AD
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-slate-900 truncate">Admin User</p>
              <p className="text-sm text-slate-500 truncate">admin@ekub.com</p>
            </div>
            <button className="relative p-2 text-slate-400 hover:text-blue-600 transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-4 h-4 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white">
                3
              </span>
            </button>
          </div>
        </div>

        {/* Main Navigation */}
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          <Link href="/dashboard" className="flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-blue-100/50 hover:text-blue-700 rounded-xl transition-colors font-medium">
            <LayoutDashboard className="w-5 h-5" />
            Dashboard
          </Link>
          <Link href="/members" className="flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-blue-100/50 hover:text-blue-700 rounded-xl transition-colors font-medium">
            <Users className="w-5 h-5" />
            Members
          </Link>
          <Link href="/operations" className="flex items-center gap-3 px-4 py-3 bg-blue-100 text-blue-700 rounded-xl transition-colors font-bold shadow-sm">
            <Activity className="w-5 h-5" />
            Operations
          </Link>
          <Link href="/settings" className="flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-blue-100/50 hover:text-blue-700 rounded-xl transition-colors font-medium">
            <Settings className="w-5 h-5" />
            Settings
          </Link>
          <Link href="/reports" className="flex items-center gap-3 px-4 py-3 text-slate-700 hover:bg-blue-100/50 hover:text-blue-700 rounded-xl transition-colors font-medium">
            <FileBarChart className="w-5 h-5" />
            Reports
          </Link>
        </nav>

        {/* Footer Navigation */}
        <div className="p-4 border-t border-blue-100/50 space-y-1">
          <a href="https://vercel.com" target="_blank" rel="noreferrer" className="flex items-center gap-3 px-4 py-3 text-slate-600 hover:bg-blue-100/50 rounded-xl transition-colors font-medium text-sm">
            <Globe className="w-5 h-5" />
            Website Vercel
          </a>
          <button className="w-full flex items-center gap-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-colors font-medium text-sm">
            <LogOut className="w-5 h-5" />
            Logout
          </button>
        </div>

      </div>
    </>
  );
}
