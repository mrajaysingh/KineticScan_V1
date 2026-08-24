import Link from "next/link";
import Image from "next/image";

export default function AuthLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="min-h-screen w-full flex flex-col md:flex-row bg-[#050505]">
      {/* Left Column: Form Section */}
      <div className="w-full md:w-1/2 min-h-screen flex flex-col p-6 md:p-12 lg:p-16 relative bg-[#111111]">
        {/* Header / Logo */}
        <div className="w-full flex justify-between items-center">
          <Link href="/" className="flex items-center group">
            <div className="relative w-32 h-8 transition-transform duration-300 group-hover:scale-105">
              <Image 
                src="/assets/logo.svg" 
                alt="KineticScan Logo" 
                fill 
                className="object-contain object-left"
                priority
              />
            </div>
          </Link>
          
          <div className="hidden sm:flex items-center gap-2 border border-white/10 rounded-full px-3 py-1.5 text-xs text-muted-foreground bg-white/5 cursor-pointer hover:bg-white/10 transition-colors">
            English
            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </div>
        </div>
        
        {/* Centered Auth Content */}
        <div className="flex-1 flex flex-col justify-center items-center w-full">
          <div className="w-full max-w-sm">
            {children}
          </div>
        </div>
      </div>

      {/* Right Column: 3D Visual Section */}
      <div className="hidden md:flex w-1/2 min-h-screen flex-col items-center justify-center p-12 relative overflow-hidden bg-black border-l border-white/5">
        
        {/* Text content */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-full text-center z-20 px-8">
          <h2 className="text-3xl lg:text-4xl font-medium text-white/90 leading-tight">
            Enterprise-grade security. <br/> Zero configuration.
          </h2>
        </div>

        {/* CSS 3D Cube Graphic (No external libraries) */}
        <div className="relative z-10 scale-125 lg:scale-150 mt-24">
          {/* Subtle glowing floor grid */}
          <div className="absolute top-[80px] -left-[100px] w-[300px] h-[100px] border border-purple-500/20 rounded-[100%] origin-center rotate-x-[60deg] shadow-[0_0_50px_rgba(157,122,255,0.2)]"></div>
          
          {/* Central Cube Element */}
          <div className="relative w-24 h-32 group perspective-1000">
            {/* Top face */}
            <div className="absolute top-0 left-0 w-24 h-24 bg-[#222] border border-white/10 origin-bottom shadow-inner transform rotate-x-60 -translate-y-12 translate-z-12 rounded-sm opacity-90 transition-all duration-1000 group-hover:-translate-y-16">
              {/* Corner nodes */}
              <div className="absolute -top-1 -left-1 w-2 h-2 rounded-full bg-white/40 shadow-[0_0_10px_#fff]"></div>
              <div className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-white/40 shadow-[0_0_10px_#fff]"></div>
              <div className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-white/40 shadow-[0_0_10px_#fff]"></div>
              <div className="absolute -bottom-1 -right-1 w-2 h-2 rounded-full bg-white/40 shadow-[0_0_10px_#fff]"></div>
            </div>
            
            {/* Front face */}
            <div className="absolute bottom-0 left-0 w-24 h-32 bg-gradient-to-b from-[#1a1a1a] to-black border-l border-r border-b border-white/5 origin-top transform rounded-b-sm transition-all duration-1000"></div>
            
            {/* Right face (simulated for isometric feel) */}
            <div className="absolute bottom-0 left-full w-8 h-32 bg-gradient-to-b from-[#111] to-black border-r border-b border-white/5 origin-left transform skew-y-[30deg] -translate-y-[13px] rounded-br-sm transition-all duration-1000"></div>
          </div>
          
          {/* Rotating orbit ring */}
          <div className="absolute top-[100px] -left-[120px] w-[340px] h-[120px] border border-white/10 rounded-[100%] animate-[spin_10s_linear_infinite] [transform-style:preserve-3d]">
            {/* Arrow on ring */}
            <div className="absolute top-1/2 right-0 w-4 h-4 text-purple-400 translate-x-2 -translate-y-2 [transform:rotateX(60deg)]">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor"><path d="M24 12l-9-8v6H0v4h15v6z"/></svg>
            </div>
          </div>
        </div>

        {/* Faded Background "3D" Text */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden opacity-[0.03]">
          <span className="text-[400px] font-black tracking-tighter text-white font-sans">SEC</span>
        </div>

      </div>
    </div>
  );
}
