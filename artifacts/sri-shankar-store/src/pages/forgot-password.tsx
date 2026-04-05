import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link, useLocation } from "wouter";
import { Store, Mail, KeyRound, ShieldCheck, RefreshCw, Copy, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

type Step = "email" | "otp" | "newpass" | "done";

export default function ForgotPassword() {
  const [, navigate] = useLocation();
  const { toast } = useToast();

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [generatedOtp, setGeneratedOtp] = useState<string | null>(null);
  const [maskedEmail, setMaskedEmail] = useState("");
  const [maskedPhone, setMaskedPhone] = useState<string | null>(null);
  const [hasPhone, setHasPhone] = useState(false);
  const [resetToken, setResetToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Something went wrong");
      setGeneratedOtp(data.otp ?? null);
      setMaskedEmail(data.maskedEmail ?? email);
      setMaskedPhone(data.maskedPhone ?? null);
      setHasPhone(data.hasPhone ?? false);
      setStep("otp");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Invalid OTP");
      setResetToken(data.resetToken);
      setStep("newpass");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resetToken, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Could not reset password");
      setStep("done");
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to resend OTP");
      setGeneratedOtp(data.otp ?? null);
      setOtp("");
      toast({ title: "New OTP generated", description: "A fresh OTP has been created." });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCopyOtp = () => {
    if (generatedOtp) {
      navigator.clipboard.writeText(generatedOtp);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const stepLabels = [
    { id: "email", label: "Enter Email", icon: Mail },
    { id: "otp", label: "Verify OTP", icon: ShieldCheck },
    { id: "newpass", label: "New Password", icon: KeyRound },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/10 via-background to-secondary/10 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-primary rounded-full mb-4">
            <Store className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-primary">Reset Password</h1>
          <p className="text-muted-foreground mt-2">Sri Shankar Cloth & Readymades</p>
        </div>

        {/* Step indicator */}
        {step !== "done" && (
          <div className="flex items-center justify-center gap-2 mb-8">
            {stepLabels.map((s, idx) => {
              const StepIcon = s.icon;
              const currentIdx = stepLabels.findIndex(sl => sl.id === step);
              const isActive = s.id === step;
              const isDone = idx < currentIdx;
              return (
                <div key={s.id} className="flex items-center gap-2">
                  <div className={`flex items-center justify-center w-9 h-9 rounded-full text-xs font-bold transition-all ${
                    isActive ? "bg-primary text-primary-foreground shadow-lg scale-110" :
                    isDone ? "bg-green-500 text-white" : "bg-muted text-muted-foreground"
                  }`}>
                    {isDone ? <Check className="w-4 h-4" /> : <StepIcon className="w-4 h-4" />}
                  </div>
                  <span className={`text-xs font-medium hidden sm:block ${isActive ? "text-primary" : "text-muted-foreground"}`}>{s.label}</span>
                  {idx < stepLabels.length - 1 && <div className={`w-8 h-0.5 ${isDone ? "bg-green-500" : "bg-border"}`} />}
                </div>
              );
            })}
          </div>
        )}

        <div className="bg-card border border-border rounded-2xl shadow-md p-8">
          {/* ── Step 1: Email ── */}
          {step === "email" && (
            <form onSubmit={handleRequestOtp} className="space-y-5">
              <div className="text-center mb-4">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full mb-3">
                  <Mail className="w-6 h-6 text-primary" />
                </div>
                <h2 className="font-serif font-bold text-xl text-foreground">Enter your email</h2>
                <p className="text-sm text-muted-foreground mt-1">We'll send an OTP to verify your identity</p>
              </div>
              <div>
                <Label htmlFor="email" className="font-medium">Registered Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="your@email.com"
                  className="mt-1.5"
                  required
                />
              </div>
              {error && <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>}
              <Button type="submit" className="w-full bg-primary text-primary-foreground font-bold py-5" disabled={loading}>
                {loading ? "Generating OTP..." : "Get OTP"}
              </Button>
              <p className="text-center text-sm text-muted-foreground">
                Remembered your password? <Link href="/login" className="text-primary font-semibold hover:underline">Sign In</Link>
              </p>
            </form>
          )}

          {/* ── Step 2: OTP Verification ── */}
          {step === "otp" && (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="text-center mb-4">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full mb-3">
                  <ShieldCheck className="w-6 h-6 text-primary" />
                </div>
                <h2 className="font-serif font-bold text-xl text-foreground">Enter OTP</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  OTP sent to <strong>{maskedEmail}</strong>
                  {hasPhone && maskedPhone && <span> and <strong>{maskedPhone}</strong></span>}
                </p>
              </div>

              {/* OTP Display Box */}
              {generatedOtp && (
                <div className="bg-gradient-to-r from-primary/10 to-secondary/10 border-2 border-primary/30 rounded-xl p-5 text-center">
                  <p className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wider">Your OTP Code</p>
                  <div className="flex items-center justify-center gap-3">
                    <span className="text-4xl font-bold font-mono tracking-[0.3em] text-primary">{generatedOtp}</span>
                    <button type="button" onClick={handleCopyOtp} className="text-muted-foreground hover:text-primary transition-colors">
                      {copied ? <Check className="w-5 h-5 text-green-600" /> : <Copy className="w-5 h-5" />}
                    </button>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">Valid for 10 minutes</p>
                </div>
              )}

              <div>
                <Label htmlFor="otp" className="font-medium">Enter 6-digit OTP</Label>
                <Input
                  id="otp"
                  value={otp}
                  onChange={e => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  placeholder="• • • • • •"
                  className="mt-1.5 text-center text-2xl tracking-[0.4em] font-mono"
                  maxLength={6}
                  required
                />
              </div>

              {error && <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>}

              <Button type="submit" className="w-full bg-primary text-primary-foreground font-bold py-5" disabled={loading || otp.length !== 6}>
                {loading ? "Verifying..." : "Verify OTP"}
              </Button>

              <div className="flex items-center justify-between text-sm">
                <button type="button" onClick={() => { setStep("email"); setError(null); }} className="text-muted-foreground hover:text-primary transition-colors">
                  ← Change email
                </button>
                <button type="button" onClick={handleResendOtp} disabled={loading} className="flex items-center gap-1 text-primary hover:underline font-medium">
                  <RefreshCw className="w-3.5 h-3.5" /> Resend OTP
                </button>
              </div>
            </form>
          )}

          {/* ── Step 3: New Password ── */}
          {step === "newpass" && (
            <form onSubmit={handleResetPassword} className="space-y-5">
              <div className="text-center mb-4">
                <div className="inline-flex items-center justify-center w-12 h-12 bg-green-100 rounded-full mb-3">
                  <KeyRound className="w-6 h-6 text-green-600" />
                </div>
                <h2 className="font-serif font-bold text-xl text-foreground">Set New Password</h2>
                <p className="text-sm text-muted-foreground mt-1">OTP verified! Create a strong new password</p>
              </div>
              <div>
                <Label htmlFor="newPassword" className="font-medium">New Password</Label>
                <Input id="newPassword" type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} placeholder="Min 6 characters" className="mt-1.5" required />
              </div>
              <div>
                <Label htmlFor="confirmPassword" className="font-medium">Confirm New Password</Label>
                <Input id="confirmPassword" type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} placeholder="Repeat new password" className="mt-1.5" required />
              </div>
              {error && <p className="text-sm text-destructive bg-destructive/10 rounded-lg px-3 py-2">{error}</p>}
              <Button type="submit" className="w-full bg-primary text-primary-foreground font-bold py-5" disabled={loading}>
                {loading ? "Updating..." : "Update Password"}
              </Button>
            </form>
          )}

          {/* ── Done ── */}
          {step === "done" && (
            <div className="text-center space-y-5">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mx-auto">
                <Check className="w-9 h-9 text-green-600" />
              </div>
              <div>
                <h2 className="font-serif font-bold text-2xl text-foreground mb-2">Password Updated!</h2>
                <p className="text-muted-foreground text-sm">Your password has been reset successfully. Please sign in with your new password.</p>
              </div>
              <Button className="w-full bg-primary text-primary-foreground font-bold py-5" onClick={() => navigate("/login")}>
                Go to Sign In
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
