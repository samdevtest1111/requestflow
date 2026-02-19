"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Request = {
  id: string;
  title: string;
  description: string;
  status: string;
  createdAt: string;
};

export default function RequestsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRequests = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/requests", {
          credentials: "include",
        });

        if (!res.ok) {
          router.push("/login");
          return;
        }

        const data = await res.json();
        setRequests(data);
      } catch {
        router.push("/login");
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 space-y-4">
      <h1 className="text-2xl font-semibold">Requests</h1>

      {requests.length === 0 && (
        <p className="text-gray-500">No requests found.</p>
      )}

      <div className="space-y-3">
        {requests.map((req) => (
          <div key={req.id} className="border rounded p-4 space-y-1">
            <h2 className="font-medium">{req.title}</h2>
            <p className="text-sm text-gray-600">{req.description}</p>
            <p className="text-xs text-gray-500">Status: {req.status}</p>
            <p className="text-xs text-gray-400">
              {new Date(req.createdAt).toLocaleString()}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
