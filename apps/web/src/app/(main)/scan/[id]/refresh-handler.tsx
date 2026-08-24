"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RefreshHandler() {
  const router = useRouter();

  useEffect(() => {
    const interval = setInterval(() => {
      router.refresh();
    }, 2000); // Poll every 2 seconds

    return () => clearInterval(interval);
  }, [router]);

  return null;
}
