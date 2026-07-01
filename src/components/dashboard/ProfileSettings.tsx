"use client";

import { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";

export default function ProfileSettings() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [message, setMessage] = useState({ text: "", type: "" });

  const [formData, setFormData] = useState({
    displayName: "",
    phone: "",
    email: "",
  });

  useEffect(() => {
    if (!user) return;
    
    // Fetch current user details from backend
    const fetchUser = async () => {
      try {
        const res = await fetch(`http://192.168.0.100:3002/api/users/${user.uid}`);
        if (res.ok) {
          const data = await res.json();
          setFormData({
            displayName: data.displayName || "",
            phone: data.phone || "",
            email: data.email || user.email || "",
          });
        }
      } catch (error) {
        console.error("Failed to fetch user data", error);
      } finally {
        setFetching(false);
      }
    };

    fetchUser();
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      const res = await fetch(`http://192.168.0.100:3002/api/users/${user.uid}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          displayName: formData.displayName,
          phone: formData.phone,
        }),
      });

      if (!res.ok) throw new Error("Failed to update profile");
      
      setMessage({ text: "Profile updated successfully!", type: "success" });
    } catch (error: any) {
      setMessage({ text: error.message, type: "error" });
    } finally {
      setLoading(false);
    }
  };

  if (fetching) {
    return <div className="p-4 text-slate-500 animate-pulse">Loading profile data...</div>;
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
      <h2 className="text-xl font-bold mb-6 text-slate-900 dark:text-white">Personal Information</h2>
      
      {message.text && (
        <div className={`p-4 mb-6 rounded-md text-sm font-medium ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Email Address (Read-only)</label>
          <input 
            type="email" 
            value={formData.email} 
            disabled
            className="w-full p-3 rounded-md border border-slate-200 bg-slate-50 text-slate-500 dark:bg-slate-800 dark:border-slate-700 cursor-not-allowed"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Display Name</label>
          <input 
            type="text" 
            name="displayName"
            required
            value={formData.displayName}
            onChange={handleChange}
            className="w-full p-3 rounded-md border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary dark:bg-slate-950 dark:border-slate-800"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Phone Number</label>
          <input 
            type="tel" 
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="e.g. +251911234567"
            className="w-full p-3 rounded-md border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary dark:bg-slate-950 dark:border-slate-800"
          />
        </div>

        <div className="pt-4 flex justify-end">
          <button 
            type="submit" 
            disabled={loading}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-md font-medium transition-colors disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </form>
    </div>
  );
}
