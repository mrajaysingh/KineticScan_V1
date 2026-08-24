"use client";

import { useState } from "react";
import { Input } from "./ui/input";
import { SubmitButton } from "./SubmitButton";
import { initializeScan } from "@/app/actions";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export function ScanForm({ isAuthenticated = false }: { isAuthenticated?: boolean }) {
  const [protocol, setProtocol] = useState("https://");
  const [domain, setDomain] = useState("");
  const [beastMode, setBeastMode] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let val = e.target.value;
    if (val.startsWith("https://")) { setProtocol("https://"); val = val.replace("https://", ""); }
    else if (val.startsWith("http://")) { setProtocol("http://"); val = val.replace("http://", ""); }
    setDomain(val);
  };

  const toggleBeast = () => {
    if (!isAuthenticated) return; // Beast mode requires login
    setBeastMode(v => !v);
  };

  return (
    <div className="flex flex-col gap-3 w-full">
      {/* Beast Mode Toggle */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleBeast}
            title={!isAuthenticated ? "Login required for Beast Mode" : undefined}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-all duration-300 focus:outline-none ${
              beastMode
                ? "bg-red-600 shadow-[0_0_12px_rgba(239,68,68,0.6)]"
                : "bg-white/10"
            } ${!isAuthenticated ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}`}
          >
            <span
              className={`inline-block h-4 w-4 transform rounded-full transition-all duration-300 ${
                beastMode ? "translate-x-6 bg-white" : "translate-x-1 bg-white/60"
              }`}
            />
          </button>

          <div>
            <span className={`text-[10px] font-mono font-black tracking-[0.25em] uppercase transition-colors ${
              beastMode ? "text-red-400" : "text-white/30"
            }`}>
              {beastMode ? "☠ BEAST MODE — ACTIVE SCAN" : "PASSIVE MODE"}
            </span>
            {beastMode && (
              <p className="text-[9px] font-mono text-red-400/60 tracking-wider mt-0.5">
                INTRUSIVE · FUZZING ENABLED · ISOLATED SYSTEMS ONLY
              </p>
            )}
            {!isAuthenticated && (
              <p className="text-[9px] font-mono text-white/20 tracking-wider mt-0.5">
                LOGIN REQUIRED TO ENABLE
              </p>
            )}
          </div>
        </div>

        {beastMode && (
          <span className="text-[9px] font-mono px-2 py-1 border border-red-500/40 text-red-400 bg-red-500/5 uppercase tracking-widest animate-pulse">
            ATTACKER MODE
          </span>
        )}
      </div>

      {/* Beast Mode warning banner */}
      {beastMode && (
        <div className="border border-red-500/30 bg-red-950/20 px-4 py-2.5 flex items-start gap-3">
          <span className="text-red-400 text-base mt-0.5 shrink-0">⚠</span>
          <p className="text-[10px] font-mono text-red-400/80 leading-relaxed">
            Beast Mode activates intrusive probes: SQLi fuzzing, directory recon, CORS abuse, verb tampering, DNS zone transfer, and subdomain enumeration.
            Only use against targets you own or have explicit written permission to test.
          </p>
        </div>
      )}

      {/* Scan Input Row */}
      <form action={initializeScan} className="flex flex-col sm:flex-row w-full items-center gap-2">
        {/* Hidden fields */}
        <input type="hidden" name="url" value={`${protocol}${domain}`} />
        <input type="hidden" name="mode" value={beastMode ? "ACTIVE" : "PASSIVE"} />

        <div className={`flex-1 w-full flex items-center bg-[#111111] h-14 transition-all px-2 ${
          beastMode
            ? "border border-red-500/60 shadow-[0_0_20px_-4px_rgba(239,68,68,0.3)] focus-within:border-red-400"
            : "border border-white/20 focus-within:border-[#9D7AFF]"
        }`}>
          <Select value={protocol} onValueChange={setProtocol}>
            <SelectTrigger className="w-[100px] h-full bg-transparent border-none rounded-none border-r border-white/10 text-white/50 focus:ring-0 focus:ring-offset-0 hover:text-white transition-colors">
              <SelectValue placeholder="Protocol" />
            </SelectTrigger>
            <SelectContent className="bg-[#111111] border-white/10 text-white">
              <SelectItem value="https://">https://</SelectItem>
              <SelectItem value="http://">http://</SelectItem>
            </SelectContent>
          </Select>

          <Input
            type="text"
            placeholder="example.com or 198.51.100.42"
            className="flex-1 bg-transparent border-none shadow-none focus-visible:ring-0 h-full font-mono text-sm sm:text-base px-4 text-white placeholder:text-white/30"
            required
            value={domain}
            onChange={handleInputChange}
          />
        </div>

        <SubmitButton className={`h-14 px-8 font-bold tracking-[0.2em] uppercase transition-all shrink-0 w-full sm:w-auto rounded-none cursor-pointer text-white ${
          beastMode
            ? "bg-red-600 hover:bg-red-500 shadow-[0_0_20px_-4px_rgba(239,68,68,0.5)]"
            : "bg-[#9D7AFF] hover:bg-[#8560f8]"
        }`}>
          {beastMode ? "☠ EXECUTE BEAST" : "EXECUTE SCAN"}
        </SubmitButton>
      </form>
    </div>
  );
}


