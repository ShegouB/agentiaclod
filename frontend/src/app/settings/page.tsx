"use client";
import { useAuthStore } from "@/lib/store";
import { User, Shield, CreditCard } from "lucide-react";

export default function SettingsPage() {
  const { user } = useAuthStore();

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-white mb-8">Settings</h1>

      {/* Profile */}
      <div className="card mb-6">
        <div className="flex items-center gap-3 mb-4">
          <User size={18} className="text-brand-400" />
          <h2 className="font-semibold text-white">Profile</h2>
        </div>
        <div className="space-y-3">
          <div>
            <label className="label">Full Name</label>
            <input className="input" defaultValue={user?.full_name || ""} placeholder="Your full name" />
          </div>
          <div>
            <label className="label">Username</label>
            <input className="input" disabled value={user?.username || ""} />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input" disabled value={user?.email || ""} />
          </div>
          <button className="btn-primary">Save changes</button>
        </div>
      </div>

      {/* Plan */}
      <div className="card mb-6">
        <div className="flex items-center gap-3 mb-4">
          <CreditCard size={18} className="text-green-400" />
          <h2 className="font-semibold text-white">Plan</h2>
        </div>
        <div className="flex items-center justify-between p-4 bg-gray-800 rounded-xl">
          <div>
            <p className="font-medium text-white capitalize">{user?.plan || "free"} Plan</p>
            <p className="text-sm text-gray-400">
              {user?.plan === "free" ? "5 agents, 100 messages/month" :
               user?.plan === "pro" ? "Unlimited agents, 10,000 messages/month" :
               "Unlimited everything"}
            </p>
          </div>
          {user?.plan === "free" && (
            <button className="btn-primary">Upgrade to Pro</button>
          )}
        </div>
      </div>

      {/* Security */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <Shield size={18} className="text-purple-400" />
          <h2 className="font-semibold text-white">Security</h2>
        </div>
        <div className="space-y-3">
          <div>
            <label className="label">New Password</label>
            <input className="input" type="password" placeholder="Enter new password" />
          </div>
          <div>
            <label className="label">Confirm Password</label>
            <input className="input" type="password" placeholder="Confirm new password" />
          </div>
          <button className="btn-secondary">Update Password</button>
        </div>
      </div>
    </div>
  );
}
