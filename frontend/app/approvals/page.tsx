"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Request = {
  id: string;
  title: string;
  description: string;
  status: string;
};

export default function ApprovalsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRequests = async () => {
    try {
      const res = await fetch("http://localhost:5000/api/requests/pending", {
        credentials: "include",
      });

      if (!res.ok) {
        router.push("/dashboard");
        return;
      }

      const data = await res.json();
      setRequests(data);
    } catch {
      router.push("/dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const updateStatus = async (id: string, status: "APPROVED" | "REJECTED") => {
    await fetch(`http://localhost:5000/api/requests/${id}/status`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    });

    fetchRequests();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Pending Approvals</h1>

      {requests.length === 0 && (
        <p className="text-gray-500">No pending requests.</p>
      )}

      <div className="space-y-3">
        {requests.map((req) => (
          <div key={req.id} className="border rounded p-4 space-y-2">
            <h2 className="font-medium">{req.title}</h2>
            <p className="text-sm text-gray-600">{req.description}</p>

            <div className="flex gap-2">
              <button
                onClick={() => updateStatus(req.id, "APPROVED")}
                className="bg-green-600 text-white px-3 py-1 rounded"
              >
                Approve
              </button>

              <button
                onClick={() => updateStatus(req.id, "REJECTED")}
                className="bg-red-600 text-white px-3 py-1 rounded"
              >
                Reject
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
