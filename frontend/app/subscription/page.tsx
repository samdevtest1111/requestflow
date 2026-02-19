"use client";

import { useRouter } from "next/navigation";

type Plan = {
  id: string;
  name: string;
  price: string;
  description: string;
};

const plans: Plan[] = [
  {
    id: "free",
    name: "Free",
    price: "₹0",
    description: "Basic request submission",
  },
  {
    id: "pro",
    name: "Pro",
    price: "₹499 / month",
    description: "Manager approvals + analytics",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    description: "Unlimited users & priority support",
  },
];

export default function SubscriptionPage() {
  const router = useRouter();

  const handleSelectPlan = async (planId: string) => {
    await fetch("http://localhost:5000/api/subscriptions/select", {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ planId }),
    });

    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen p-6">
      <h1 className="text-2xl font-semibold mb-6">Choose a Subscription</h1>

      <div className="grid gap-4 md:grid-cols-3">
        {plans.map((plan) => (
          <div key={plan.id} className="border rounded p-6 space-y-3">
            <h2 className="text-xl font-medium">{plan.name}</h2>
            <p className="text-gray-600">{plan.description}</p>
            <p className="font-semibold">{plan.price}</p>

            <button
              onClick={() => handleSelectPlan(plan.id)}
              className="w-full bg-black text-white py-2 rounded"
            >
              Select Plan
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
