"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { updatePassword, EmailAuthProvider, reauthenticateWithCredential } from "firebase/auth";

export default function SecuritySettings() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [showReauth, setShowReauth] = useState(false);

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setPasswords(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (passwords.newPassword !== passwords.confirmPassword) {
      setMessage({ text: "New passwords do not match", type: "error" });
      return;
    }

    if (passwords.newPassword.length < 6) {
      setMessage({ text: "Password must be at least 6 characters", type: "error" });
      return;
    }

    setLoading(true);
    setMessage({ text: "", type: "" });

    try {
      // If user signed in with Google, updating password might fail unless they have an email/password provider.
      // Assuming they use email/password here.
      await updatePassword(user, passwords.newPassword);
      setMessage({ text: "Password updated successfully!", type: "success" });
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setShowReauth(false);
    } catch (error: any) {
      // Firebase throws 'auth/requires-recent-login' if the session is too old
      if (error.code === 'auth/requires-recent-login') {
        setShowReauth(true);
        setMessage({ text: "Please enter your current password to verify your identity.", type: "error" });
      } else {
        setMessage({ text: error.message || "Failed to update password", type: "error" });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReauthenticate = async () => {
    if (!user || !user.email) return;
    setLoading(true);
    
    try {
      const credential = EmailAuthProvider.credential(user.email, passwords.currentPassword);
      await reauthenticateWithCredential(user, credential);
      // If successful, try updating password again
      await updatePassword(user, passwords.newPassword);
      setMessage({ text: "Identity verified and password updated!", type: "success" });
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setShowReauth(false);
    } catch (error: any) {
      setMessage({ text: "Authentication failed. Incorrect current password.", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-6 shadow-sm">
      <h2 className="text-xl font-bold mb-2 text-slate-900 dark:text-white">Security Settings</h2>
      <p className="text-sm text-slate-500 mb-6">Update your password to keep your account secure.</p>
      
      {message.text && (
        <div className={`p-4 mb-6 rounded-md text-sm font-medium ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
          {message.text}
        </div>
      )}

      {showReauth && (
        <div className="mb-6 p-4 border border-amber-200 bg-amber-50 rounded-md">
          <p className="text-sm text-amber-800 mb-3 font-medium">Session expired. Please enter your current password to continue.</p>
          <input 
            type="password" 
            name="currentPassword"
            placeholder="Current Password"
            value={passwords.currentPassword}
            onChange={handleChange}
            className="w-full p-3 rounded-md border border-amber-200 focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
          />
          <button 
            onClick={handleReauthenticate}
            disabled={loading || !passwords.currentPassword}
            className="mt-3 bg-amber-600 hover:bg-amber-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors"
          >
            {loading ? "Verifying..." : "Verify & Update"}
          </button>
        </div>
      )}

      <form onSubmit={handleUpdatePassword} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">New Password</label>
          <input 
            type="password" 
            name="newPassword"
            required
            value={passwords.newPassword}
            onChange={handleChange}
            className="w-full p-3 rounded-md border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary dark:bg-slate-950 dark:border-slate-800"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300">Confirm New Password</label>
          <input 
            type="password" 
            name="confirmPassword"
            required
            value={passwords.confirmPassword}
            onChange={handleChange}
            className="w-full p-3 rounded-md border border-slate-200 focus:outline-none focus:ring-2 focus:ring-primary dark:bg-slate-950 dark:border-slate-800"
          />
        </div>

        <div className="pt-4 flex justify-end">
          <button 
            type="submit" 
            disabled={loading || showReauth}
            className="bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-200 dark:text-slate-900 text-white px-6 py-2.5 rounded-md font-medium transition-colors disabled:opacity-50"
          >
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
