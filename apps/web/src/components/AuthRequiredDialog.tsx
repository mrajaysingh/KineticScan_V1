"use client";

import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Lock } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface AuthRequiredDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  actionName: string;
}

export function AuthRequiredDialog({ isOpen, onOpenChange, actionName }: AuthRequiredDialogProps) {
  const pathname = usePathname();
  
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] bg-[#111111] border-white/10 text-white">
        <DialogHeader>
          <div className="mx-auto w-12 h-12 bg-[#9D7AFF]/10 rounded-full flex items-center justify-center mb-4">
            <Lock className="w-6 h-6 text-[#9D7AFF]" />
          </div>
          <DialogTitle className="text-center text-xl font-bold uppercase tracking-wide">
            Authentication Required
          </DialogTitle>
          <DialogDescription className="text-center text-white/60">
            You must be logged in to {actionName}. Creating an account is free and grants access to detailed perimeter intelligence.
          </DialogDescription>
        </DialogHeader>
        <div className="flex flex-col gap-3 mt-4">
          <Link href={`/signup?callbackUrl=${encodeURIComponent(pathname)}`}>
            <Button className="w-full bg-[#9D7AFF] text-black hover:bg-[#8560f8] font-bold uppercase tracking-widest text-xs h-10">
              Create Free Account
            </Button>
          </Link>
          <Link href={`/login?callbackUrl=${encodeURIComponent(pathname)}`}>
            <Button variant="outline" className="w-full bg-transparent border-white/20 text-white hover:bg-white/5 font-bold uppercase tracking-widest text-xs h-10">
              Log In
            </Button>
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
