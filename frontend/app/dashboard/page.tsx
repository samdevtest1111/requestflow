"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

// Added isPro property here to fix the TS error
type User = { userId: string; role: string; isPro?: boolean };

type Request = {
  id: string;
  title: string;
  description: string;
  status: string;
  user?: { name: string; email: string };
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const fetchData = async () => {
    try {
      const userRes = await fetch("http://localhost:5000/api/auth/me", {
        credentials: "include",
      });
      if (!userRes.ok) throw new Error();
      const userData = await userRes.json();
      setUser(userData);

      const reqUrl =
        userData.role === "manager"
          ? "http://localhost:5000/api/approval/pending"
          : "http://localhost:5000/api/requests";

      const reqRes = await fetch(reqUrl, { credentials: "include" });
      const reqData = await reqRes.json();
      setRequests(reqData.requests || []);
    } catch {
      router.push("/login");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRequestSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    try {
      const res = await fetch("http://localhost:5000/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
        credentials: "include",
      });

      const data = await res.json();

      if (res.ok) {
        setTitle("");
        setDescription("");
        fetchData();
      } else {
        setError(data.message || "Failed to submit request");
      }
    } catch (err) {
      setError("Server connection failed. Please try again.");
    }
  };

  const handleAction = async (id: string, action: "approve" | "reject") => {
    await fetch(`http://localhost:5000/api/approval/${action}/${id}`, {
      method: "PATCH",
      credentials: "include",
    });
    fetchData();
  };

  const handleLogout = async () => {
    await fetch("http://localhost:5000/api/auth/logout", {
      method: "POST",
      credentials: "include",
    });
    router.push("/login");
  };

  if (loading)
    return (
      <div className="h-screen flex items-center justify-center text-slate-400 font-medium">
        Loading Session...
      </div>
    );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
              P
            </div>
            <span className="font-semibold text-slate-800 tracking-tight text-lg">
              Portal.io
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right mr-2 flex flex-col items-end">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                Access Level
              </p>
              <div className="flex items-center gap-2">
                <p className="text-sm font-bold text-indigo-600 uppercase">
                  {user?.role}
                </p>
                {/* PRO INDICATOR BADGE */}
                {user?.isPro && (
                  <span className="text-[9px] bg-gradient-to-r from-amber-400 to-orange-500 text-white px-2 py-0.5 rounded-full font-black tracking-tighter shadow-sm border border-amber-200">
                    PRO
                  </span>
                )}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-lg transition-all border border-slate-200"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            {user?.role === "user" && !user?.isPro && (
              <section className="bg-gradient-to-br from-indigo-600 to-violet-700 rounded-2xl p-6 text-white shadow-lg shadow-indigo-100">
                <div className="flex justify-between items-start mb-4">
                  <div className="bg-white/20 p-2 rounded-lg">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon>
                    </svg>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] bg-indigo-400/30 px-2 py-1 rounded">
                    Membership
                  </span>
                </div>
                <h3 className="text-lg font-bold mb-1">Upgrade to Pro</h3>
                <p className="text-indigo-100 text-xs leading-relaxed mb-4">
                  Get active subscriptions to submit unlimited requests and
                  unlock manager reviews.
                </p>
                <button
                  onClick={() => router.push("/subscription")}
                  className="w-full bg-white text-indigo-600 font-bold py-2.5 rounded-xl text-sm transition-transform active:scale-95 hover:bg-indigo-50"
                >
                  View Pricing Plans
                </button>
              </section>
            )}

            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <h2 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-6">
                {user?.role === "manager" ? "Control Center" : "New Submission"}
              </h2>
              {user?.role === "user" ? (
                <form onSubmit={handleRequestSubmit} className="space-y-4">
                  {error && (
                    <div className="p-4 bg-rose-50 border border-rose-100 text-rose-600 rounded-xl text-xs font-bold space-y-2">
                      <p>⚠️ {error}</p>
                      {error.toLowerCase().includes("subscription") && (
                        <button
                          type="button"
                          onClick={() => router.push("/subscription")}
                          className="block text-indigo-600 underline hover:text-indigo-800"
                        >
                          Unlock access here →
                        </button>
                      )}
                    </div>
                  )}

                  <div>
                    <label className="block text-[11px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                      Request Title
                    </label>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Budget Approval"
                      className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-black text-slate-500 uppercase tracking-wider mb-1.5">
                      Detailed Reasoning
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Explain why this is needed..."
                      className="w-full bg-slate-50 border border-slate-200 p-3 rounded-xl text-sm h-32 focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-indigo-600 text-white font-bold py-3 rounded-xl hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 active:scale-[0.98]"
                  >
                    Submit Request
                  </button>
                </form>
              ) : (
                <div className="bg-indigo-50/50 p-5 rounded-2xl border border-indigo-100">
                  <p className="text-sm text-indigo-900 font-semibold">
                    Admin Dashboard active.
                  </p>
                  <p className="text-xs text-indigo-700/70 mt-1">
                    Review pending employee submissions.
                  </p>
                </div>
              )}
            </section>
          </div>

          <div className="lg:col-span-8">
            <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <h2 className="font-bold text-slate-800 flex items-center gap-2">
                  {user?.role === "manager" ? "Global Queue" : "My Requests"}
                  <span className="text-[10px] bg-indigo-100 text-indigo-600 px-2 py-0.5 rounded-md">
                    LIVE
                  </span>
                </h2>
                <span className="text-xs font-bold text-slate-500 bg-white border border-slate-200 px-3 py-1 rounded-full shadow-sm">
                  {requests.length} Total
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {requests.length === 0 && (
                  <div className="py-24 text-center">
                    <p className="text-slate-400 text-sm font-medium">
                      No active requests found.
                    </p>
                  </div>
                )}

                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="space-y-1.5 flex-1">
                      {user?.role === "manager" && req.user && (
                        <p className="text-[11px] font-black text-indigo-600 uppercase tracking-tighter mb-1">
                          {req.user.name}
                        </p>
                      )}
                      <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                        {req.title}
                      </h3>
                      <p className="text-sm text-slate-500 leading-relaxed max-w-md">
                        {req.description}
                      </p>
                      <div className="pt-2">
                        <span
                          className={`text-[10px] font-black px-2.5 py-1 rounded-lg uppercase border shadow-sm ${
                            req.status === "approved"
                              ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                              : req.status === "rejected"
                                ? "bg-rose-50 border-rose-200 text-rose-700"
                                : "bg-amber-50 border-amber-200 text-amber-700"
                          }`}
                        >
                          {req.status}
                        </span>
                      </div>
                    </div>

                    {user?.role === "manager" && req.status === "pending" && (
                      <div className="flex gap-2 shrink-0">
                        <button
                          onClick={() => handleAction(req.id, "approve")}
                          className="px-4 py-2 bg-emerald-600 text-white text-[11px] font-bold rounded-xl hover:bg-emerald-700 shadow-md shadow-emerald-100"
                        >
                          APPROVE
                        </button>
                        <button
                          onClick={() => handleAction(req.id, "reject")}
                          className="px-4 py-2 bg-white text-rose-600 text-[11px] font-bold rounded-xl border border-rose-200 hover:bg-rose-50"
                        >
                          REJECT
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
