"use client";

import { Trophy, Search, Filter, CheckCircle2, FileText, ChevronRight } from "lucide-react";

export default function OperationsDashboard() {
  const pendingApprovals = [
    { id: 1, name: "Abebe K.", amount: "5,000", time: "Yesterday", status: "Pending", avatar: "A" },
    { id: 2, name: "Sara A.", amount: "5,000", time: "Yesterday", status: "Pending", avatar: "S" },
    { id: 3, name: "Dawit M.", amount: "5,000", time: "Today", status: "Pending", avatar: "D" },
  ];

  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8 font-sans">
      {/* Header */}
      <div className="max-w-7xl mx-auto mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Ekub Management</h1>
        <div className="flex items-center text-sm text-slate-500 mt-1">
          <span className="hover:text-slate-700 cursor-pointer">Operations</span>
          <ChevronRight className="w-4 h-4 mx-1" />
          <span className="font-medium text-slate-900">Cycle #4</span>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Progress Card */}
        <div className="lg:col-span-5 space-y-6">
          {/* Main Progress Card */}
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
            {/* Green Header */}
            <div className="bg-emerald-500 p-6 text-white flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-full">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-lg font-bold">Weekly Draw is Ready (Cycle #4)</h2>
            </div>

            <div className="p-6">
              <div className="mb-6">
                <div className="flex justify-between items-end mb-2">
                  <span className="text-sm font-semibold text-slate-700">Members Paid</span>
                  <span className="text-sm font-bold text-slate-900">18 / 20</span>
                </div>
                {/* Progress Bar */}
                <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '90%' }}></div>
                </div>
                <p className="text-xs text-slate-500 mt-2">Almost everyone has contributed. 2 pending.</p>
              </div>

              <div className="mb-6 text-center py-4 bg-slate-50 rounded-xl border border-slate-100">
                <p className="text-sm text-slate-500 mb-1 font-medium">Total Pool Size</p>
                <p className="text-3xl font-bold text-slate-900">90,000 ETB</p>
              </div>

              <button className="w-full bg-blue-600 hover:bg-blue-700 transition-colors text-white font-bold py-4 rounded-xl text-lg shadow-sm">
                RUN DRAW NOW 🎡
              </button>
            </div>
          </div>

          {/* Metric Cards */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500 font-medium mb-1">Current Pool</p>
              <p className="text-xl font-bold text-slate-900">ETB 90,000</p>
            </div>
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-slate-200">
              <p className="text-sm text-slate-500 font-medium mb-1">Next Draw In</p>
              <p className="text-xl font-bold text-slate-900">2 days</p>
            </div>
          </div>
        </div>

        {/* Right Column: Payment Approvals Queue */}
        <div className="lg:col-span-7">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 flex flex-col h-full">
            
            <div className="p-6 border-b border-slate-100">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <h2 className="text-lg font-bold text-slate-900">Payment Approvals Queue</h2>
                <div className="flex items-center gap-2">
                  <span className="bg-amber-100 text-amber-800 text-xs font-bold px-2.5 py-1 rounded-full">
                    3 Pending
                  </span>
                </div>
              </div>

              {/* Search & Filter */}
              <div className="flex gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="Search members..." 
                    className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                  />
                </div>
                <button className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors flex items-center justify-center">
                  <Filter className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* List */}
            <div className="p-0 flex-1 overflow-auto">
              <ul className="divide-y divide-slate-100">
                {pendingApprovals.map((member) => (
                  <li key={member.id} className="p-4 sm:p-6 hover:bg-slate-50 transition-colors group flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    
                    {/* Member Info */}
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-lg shrink-0">
                        {member.avatar}
                      </div>
                      <div>
                        <p className="font-bold text-slate-900">{member.name}</p>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-sm font-semibold text-slate-700">{member.amount} ETB</span>
                          <span className="text-xs text-slate-400">•</span>
                          <span className="text-xs text-slate-500">{member.time}</span>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
                      <span className="bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold px-2.5 py-1 rounded-md sm:hidden">
                        {member.status}
                      </span>
                      
                      <div className="flex items-center gap-2">
                        <span className="hidden sm:inline-block bg-amber-50 border border-amber-200 text-amber-700 text-xs font-semibold px-2.5 py-1 rounded-md mr-2">
                          {member.status}
                        </span>
                        
                        <button 
                          className="flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-lg transition-colors border border-emerald-200/50"
                          title="View Receipt"
                        >
                          <FileText className="w-4 h-4" />
                          <span className="hidden sm:inline">Receipt</span>
                        </button>
                        
                        <button 
                          className="flex items-center justify-center w-9 h-9 text-white bg-emerald-500 hover:bg-emerald-600 rounded-lg transition-colors shadow-sm"
                          title="Approve Payment"
                        >
                          <CheckCircle2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            
          </div>
        </div>
        
      </div>
    </div>
  );
}
