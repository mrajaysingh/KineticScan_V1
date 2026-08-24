"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, Eye, EyeOff } from "lucide-react";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      
      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const isFormValid = email.length > 0 && password.length > 0;

  return (
    <div className="w-full flex flex-col animate-in fade-in duration-700">
      
      <div className="mb-8">
        <h1 className="text-3xl font-semibold text-white mb-2 tracking-tight">Welcome!</h1>
        <p className="text-sm text-muted-foreground">
          Log in to KineticScan to continue to KineticScan.
        </p>
      </div>

      <div className="space-y-3 mb-6">
        <Button variant="outline" className="w-full bg-[#1A1A1A] border-white/5 hover:bg-white/5 h-12 flex items-center justify-center gap-3">
          <svg viewBox="0 0 24 24" width="18" height="18" xmlns="http://www.w3.org/2000/svg"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/><path d="M1 1h22v22H1z" fill="none"/></svg>
          <span className="text-white/90">Log in with Google</span>
        </Button>
        <Button variant="outline" className="w-full bg-[#1A1A1A] border-white/5 hover:bg-white/5 h-12 flex items-center justify-center gap-3">
          <svg height="18" viewBox="0 0 16 16" width="18" fill="white"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"></path></svg>
          <span className="text-white/90">Log in with GitHub</span>
        </Button>
      </div>

      <div className="flex items-center my-6">
        <div className="flex-1 border-t border-white/10"></div>
        <span className="px-3 text-xs text-muted-foreground uppercase tracking-wider">OR</span>
        <div className="flex-1 border-t border-white/10"></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-medium text-white/90">Email</label>
          <Input
            type="email"
            placeholder="sameersidd.design@gmail.com"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-transparent border-white/10 text-white placeholder:text-white/20 h-12 focus-visible:ring-1 focus-visible:ring-[#9D7AFF] focus-visible:border-[#9D7AFF]"
          />
        </div>
        
        <div className="space-y-2 relative">
          <div className="flex justify-between items-center">
            <label className="text-sm font-medium text-white/90">Password</label>
            <Link href="/forgot" className="text-sm text-[#9D7AFF] hover:text-[#b498ff] hover:underline">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder="••••••••"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={`bg-transparent text-white placeholder:text-white/20 h-12 pr-10 focus-visible:ring-1 focus-visible:ring-[#9D7AFF] focus-visible:border-[#9D7AFF] ${error ? 'border-red-500 focus-visible:ring-red-500 focus-visible:border-red-500' : 'border-white/10'}`}
            />
            <button 
              type="button" 
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 hover:text-white/70 transition-colors"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          
          {error && (
            <div className="flex items-center justify-between mt-2 animate-in fade-in">
              <p className="text-sm text-red-500">{error}</p>
              <div className="bg-[#b498ff] text-black text-xs font-bold px-2 py-1 rounded relative">
                Error
                <div className="absolute top-1/2 -left-1 -translate-y-1/2 border-[4px] border-transparent border-r-[#b498ff]"></div>
              </div>
            </div>
          )}
        </div>

        <Button 
          type="submit" 
          disabled={loading || !isFormValid}
          className={`w-full h-12 mt-4 transition-all duration-300 ${isFormValid ? 'bg-[#9D7AFF] hover:bg-[#8b65f5] text-white' : 'bg-white/5 text-white/40 hover:bg-white/5'}`}
        >
          {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {loading ? "Logging in..." : "Log in"}
        </Button>
        
        <div className="text-center text-sm text-muted-foreground mt-6">
          Don't have an account? <Link href="/signup" className="text-white hover:underline ml-1">Sign up</Link>
        </div>
      </form>

    </div>
  );
}
