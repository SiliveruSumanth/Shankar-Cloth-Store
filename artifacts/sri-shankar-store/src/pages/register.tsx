import { useRegister, getGetMeQueryKey } from "@workspace/api-client-react";
import { useAuthToken } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useLocation } from "wouter";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Store } from "lucide-react";

export default function Register() {
  const [, navigate] = useLocation();
  const { setToken } = useAuthToken();
  const queryClient = useQueryClient();
  const register = useRegister();

  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", confirmPassword: "" });
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    register.mutate(
      { data: { name: form.name, email: form.email, password: form.password, phone: form.phone || null } },
      {
        onSuccess: (data) => {
          setToken(data.token);
          queryClient.invalidateQueries({ queryKey: getGetMeQueryKey() });
          navigate("/");
        },
        onError: () => {
          setError("Registration failed. Email may already be in use.");
        },
      }
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full mb-4">
            <Store className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-primary">Create Account</h1>
          <p className="text-muted-foreground mt-2">Join the Sri Shankar family</p>
        </div>

        <div className="bg-card border border-border rounded-2xl shadow-md p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="name" className="font-medium">Full Name *</Label>
              <Input id="name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Your full name" className="mt-1.5" required />
            </div>
            <div>
              <Label htmlFor="email" className="font-medium">Email Address *</Label>
              <Input id="email" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="your@email.com" className="mt-1.5" required />
            </div>
            <div>
              <Label htmlFor="phone" className="font-medium">Phone Number (Optional)</Label>
              <Input id="phone" value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} placeholder="+91 98765 43210" className="mt-1.5" />
            </div>
            <div>
              <Label htmlFor="password" className="font-medium">Password *</Label>
              <Input id="password" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} placeholder="Min 6 characters" className="mt-1.5" required />
            </div>
            <div>
              <Label htmlFor="confirmPassword" className="font-medium">Confirm Password *</Label>
              <Input id="confirmPassword" type="password" value={form.confirmPassword} onChange={e => setForm(f => ({ ...f, confirmPassword: e.target.value }))} placeholder="Repeat password" className="mt-1.5" required />
            </div>

            {error && (
              <div className="bg-destructive/10 border border-destructive/20 text-destructive text-sm rounded-lg px-4 py-3">{error}</div>
            )}

            <Button
              type="submit"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 font-bold py-5 mt-2"
              disabled={register.isPending}
            >
              {register.isPending ? "Creating Account..." : "Create Account"}
            </Button>
          </form>

          <p className="text-center text-sm text-muted-foreground mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-semibold hover:underline">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
