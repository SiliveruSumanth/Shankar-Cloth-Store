import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

type UserData = {
  name?: string;
  email?: string;
  phone?: string;
  role?: string;
};

export default function Account() {
  const [user, setUser] = useState<UserData | null>(null);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        setUser(null);
      }
    }
  }, []);

  return (
    <div className="container mx-auto px-4 py-10">
      <div className="mx-auto max-w-3xl rounded-2xl border bg-white p-6 shadow-sm">
        <h1 className="mb-2 text-3xl font-bold text-primary">My Account</h1>
        <p className="mb-6 text-gray-600">View your profile and account details.</p>

        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-xl border p-4">
            <p className="text-sm text-gray-500">Name</p>
            <p className="text-base font-medium">{user?.name || "User"}</p>
          </div>

          <div className="rounded-xl border p-4">
            <p className="text-sm text-gray-500">Email</p>
            <p className="text-base font-medium">{user?.email || "Not available"}</p>
          </div>

          <div className="rounded-xl border p-4">
            <p className="text-sm text-gray-500">Phone</p>
            <p className="text-base font-medium">{user?.phone || "Not available"}</p>
          </div>

          <div className="rounded-xl border p-4">
            <p className="text-sm text-gray-500">Role</p>
            <p className="text-base font-medium">{user?.role || "Customer"}</p>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <Link href="/products">
            <Button>Continue Shopping</Button>
          </Link>
          <Link href="/wishlist">
            <Button variant="outline">Go to Wishlist</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}