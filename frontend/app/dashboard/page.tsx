"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type User = { userId: string; role: string };
type Request = {
  id: string;
  title: string;
  description: string;
  status: string;
};

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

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
    if (!title || !description) return;

    try {
      const res = await fetch("http://localhost:5000/api/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description }),
        credentials: "include",
      });
      if (res.ok) {
        setTitle("");
        setDescription("");
        fetchData();
      }
    } catch (err) {
      console.error("Submission failed", err);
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
      <div className="h-screen flex items-center justify-center text-slate-400">
        Loading Session...
      </div>
    );

  return (
    <div className="min-h-screen bg-[#f8fafc] text-slate-900 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white font-bold">
              P
            </div>
            <span className="font-semibold text-slate-800 tracking-tight">
              Portal.io
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right mr-2">
              <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                Role
              </p>
              <p className="text-sm font-bold text-indigo-600 uppercase">
                {user?.role}
              </p>
            </div>
            <button
              onClick={handleLogout}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-md transition-colors border border-transparent hover:border-slate-200"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-6">
            <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
              <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-widest mb-4">
                Quick Actions
              </h2>
              {user?.role === "user" ? (
                <form onSubmit={handleRequestSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">
                      Request Title
                    </label>
                    <input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Server Access"
                      className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1 uppercase">
                      Details
                    </label>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="Provide reasoning..."
                      className="w-full bg-slate-50 border border-slate-200 p-2.5 rounded-lg text-sm h-32 focus:ring-2 focus:ring-indigo-500 focus:bg-white transition-all outline-none resize-none"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full bg-indigo-600 text-white font-semibold py-2.5 rounded-lg hover:bg-indigo-700 transition-all shadow-md shadow-indigo-200"
                  >
                    Submit Request
                  </button>
                </form>
              ) : (
                <div className="bg-indigo-50 p-4 rounded-lg border border-indigo-100">
                  <p className="text-sm text-indigo-800 leading-relaxed font-medium">
                    Manager View: Use the list on the right to review, approve,
                    or reject employee requests.
                  </p>
                </div>
              )}
            </section>
          </div>

          <div className="lg:col-span-8">
            <section className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <h2 className="font-semibold text-slate-800">
                  {user?.role === "manager"
                    ? "Pending Approvals"
                    : "Recent Submissions"}
                </h2>
                <span className="text-xs font-medium text-slate-500 bg-slate-200 px-2 py-0.5 rounded-full">
                  {requests.length}
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {requests.length === 0 && (
                  <div className="py-20 text-center">
                    <p className="text-slate-400 text-sm">No requests found.</p>
                  </div>
                )}

                {requests.map((req) => (
                  <div
                    key={req.id}
                    className="p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/80 transition-colors"
                  >
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-slate-900 uppercase tracking-tight">
                        {req.title}
                      </h3>
                      <p className="text-sm text-slate-500">
                        {req.description}
                      </p>
                      <div className="mt-2">
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full uppercase border ${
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
                          className="px-3 py-1.5 bg-white text-emerald-600 text-[11px] font-bold rounded border border-emerald-200 hover:bg-emerald-600 hover:text-white transition-all"
                        >
                          APPROVE
                        </button>
                        <button
                          onClick={() => handleAction(req.id, "reject")}
                          className="px-3 py-1.5 bg-white text-rose-600 text-[11px] font-bold rounded border border-rose-200 hover:bg-rose-600 hover:text-white transition-all"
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
