"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Plan = {
  id: string;
  name: string;
  price: number;
  duration: number;
};

export default function SubscriptionPage() {
  const router = useRouter();
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showSuccess, setShowSuccess] = useState(false); // Custom template state

  useEffect(() => {
    const fetchPlans = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/admin/plans");
        if (!res.ok) throw new Error("Failed to load plans");
        const data = await res.json();
        setPlans(data);
      } catch (err) {
        setError("Could not load plans. Make sure your backend is running.");
      } finally {
        setLoading(false);
      }
    };
    fetchPlans();
  }, []);

  const handleSelectPlan = async (planId: string) => {
    setError("");
    try {
      const res = await fetch("http://localhost:5000/api/payment/subscribe", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Subscription failed");
      }

      // Trigger custom template instead of alert
      setShowSuccess(true);

      // Redirect after a short delay so they can see the pretty modal
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 2000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    }
  };

  if (loading) return <div className="p-10 text-center">Loading plans...</div>;

  return (
    <div className="min-h-screen p-6 bg-gray-50 relative">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl text-gray-800 font-bold mb-2">
          Upgrade Your Account
        </h1>
        <p className="text-gray-600 mb-8">
          Choose a plan to unlock request submissions and manager approvals.
        </p>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded mb-6">
            {error}
          </div>
        )}

        <div className="grid gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className="bg-white border rounded-xl p-6 shadow-sm flex flex-col justify-between"
            >
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-800">{plan.name}</h2>
                <div className="text-3xl font-extrabold text-gray-800">
                  ₹{plan.price}{" "}
                  <span className="text-sm font-normal text-gray-500">
                    / {plan.duration} days
                  </span>
                </div>
                <ul className="text-gray-600 text-sm space-y-2">
                  <li>✅ Access to Request System</li>
                  <li>✅ Priority Support</li>
                  <li>✅ Manager Dashboard</li>
                </ul>
              </div>

              <button
                onClick={() => handleSelectPlan(plan.id)}
                className="mt-8 w-full bg-black text-white py-3 rounded-lg font-medium hover:bg-gray-800 transition-colors"
              >
                Get Started
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* --- CUSTOM SUCCESS TEMPLATE --- */}
      {showSuccess && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl text-center transform animate-in zoom-in-95 duration-300">
            <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
              <svg
                fill="none"
                stroke="currentColor"
                strokeWidth="3"
                viewBox="0 0 24 24"
                className="w-10 h-10"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Payment Verified!
            </h2>
            <p className="text-gray-500">
              Your account is now active. We`&apos;`re taking you to the
              dashboard...
            </p>
            <div className="mt-6 flex justify-center">
              <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
