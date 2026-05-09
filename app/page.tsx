'use client';
import { useState } from 'react';
import { Terminal, Code, Gamepad, Play, Layers } from 'lucide-react';

export default function Home() {
  const [activeTab, setActiveTab] = useState<'preview' | 'instructions'>('preview');

  return (
    <main className="min-h-screen bg-[#050505] text-white font-sans flex flex-col relative overflow-hidden select-none">
      {/* Background Radial Pattern */}
      <div className="absolute inset-0 opacity-20 pointer-events-none z-0" style={{ backgroundImage: 'radial-gradient(#330000 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>

      <header className="bg-black/60 border-b border-red-900/50 p-4 flex justify-between items-center relative z-10">
        <div className="flex items-center gap-2">
          <Gamepad className="text-red-500" />
          <h1 className="text-xl font-black italic tracking-tighter text-red-500">HANTU GELUT <span className="text-[10px] bg-red-900 px-1 ml-2 rounded font-sans not-italic tracking-normal text-white">WORKSPACE</span></h1>
        </div>
        <div className="flex gap-4">
           <div className="text-right flex flex-col items-end">
              <span className="text-[10px] text-gray-500 font-mono tracking-widest uppercase">SYSTEM_STATE</span>
              <span className="text-sm font-bold text-teal-400">ONLINE</span>
           </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden relative z-10">
        {/* Sidebar Nav */}
        <aside className="w-64 bg-black/40 border-r border-red-900/30 flex flex-col p-2 space-y-2 relative">
          <div className="absolute inset-y-0 right-0 w-1 bg-gradient-to-b from-transparent via-red-900/20 to-transparent"></div>
          
          <button 
            onClick={() => setActiveTab('preview')}
            className={`flex items-center gap-2 p-3 rounded text-sm transition-colors font-mono tracking-wide ${activeTab === 'preview' ? 'bg-red-600/20 text-red-400 border border-red-600 shadow-[0_0_8px_rgba(239,68,68,0.4)]' : 'text-gray-500 hover:bg-white/5 hover:text-white border border-transparent'}`}
          >
            <Play size={16} /> [ GAME_PREVIEW ]
          </button>
          <button 
            onClick={() => setActiveTab('instructions')}
            className={`flex items-center gap-2 p-3 rounded text-sm transition-colors font-mono tracking-wide ${activeTab === 'instructions' ? 'bg-teal-900/30 text-teal-400 border border-teal-500 shadow-[0_0_8px_rgba(20,184,166,0.4)]' : 'text-gray-500 hover:bg-white/5 hover:text-white border border-transparent'}`}
          >
            <Code size={16} /> [ SOURCE_CODE ]
          </button>
          
          <div className="mt-8 p-4 bg-gray-900/50 rounded border border-white/10 text-xs text-gray-400 relative z-10">
            <p className="mb-3 uppercase text-white font-bold tracking-widest text-[10px]">Controls Info</p>
            <div className="space-y-2">
              <div className="flex justify-between items-center"><span className="text-[10px] font-mono">MOVE</span> <kbd className="px-1 border border-white/10 bg-white/5 rounded text-white">ARROWS</kbd></div>
              <div className="flex justify-between items-center"><span className="text-[10px] font-mono">PUNCH (-15 STM)</span> <kbd className="px-1 border border-white/10 bg-white/5 rounded text-white font-black">D</kbd></div>
              <div className="flex justify-between items-center"><span className="text-[10px] font-mono">KICK (-15 STM)</span> <kbd className="px-1 border border-white/10 bg-white/5 rounded text-white font-black">A</kbd></div>
              <div className="flex justify-between items-center"><span className="text-[10px] font-mono">JUMP</span> <kbd className="px-1 border border-white/10 bg-white/5 rounded text-white font-black">UP</kbd></div>
              <div className="flex justify-between items-center"><span className="text-[10px] font-mono">BLOCK</span> <kbd className="px-1 border border-white/10 bg-white/5 rounded text-white font-black">W</kbd></div>
            </div>
            <div className="mt-4 pt-4 border-t border-red-500/20">
               <span className="text-[10px] font-mono text-red-400">COMBO: POCONG</span>
               <div className="text-red-500 text-[10px] font-mono mt-1 px-2 py-1 border border-red-500/30 bg-red-500/5 text-center tracking-[0.3em]">
                 [ B ] [ C ] [ A ]
               </div>
            </div>
          </div>
        </aside>

        {/* Content Area */}
        <section className="flex-1 bg-transparent relative p-6 overflow-y-auto">
          {activeTab === 'preview' && (
            <div className="w-full h-full flex flex-col items-center justify-center">
              <div className="bg-black border border-red-900/50 rounded-lg overflow-hidden shadow-[0_0_30px_rgba(220,38,38,0.15)] relative" style={{ width: 800, height: 600 }}>
                {/* Visual Iframe placeholder for AI Studio environment */}
                <iframe 
                  src="/game/index.html" 
                  className="w-full h-full border-0"
                  title="Game Preview"
                  sandbox="allow-scripts allow-same-origin"
                />
                <div className="absolute bottom-4 right-4 text-[9px] font-mono text-white/20 pointer-events-none">
                  DOCKER_REVISION: 1.0.4-STABLE | CLEAN_ARCH_GO
                </div>
              </div>
              <div className="mt-4 flex gap-8 text-[10px] font-mono uppercase text-gray-500 tracking-widest">
                <span>Playable HTML/JS Preview</span>
                <span className="text-teal-400">Powered by Phaser 3</span>
              </div>
            </div>
          )}

          {activeTab === 'instructions' && (
            <div className="max-w-4xl mx-auto space-y-6">
              <div className="bg-gray-900/40 p-6 rounded-lg border border-teal-900/50 shadow-[0_0_15px_rgba(20,184,166,0.1)] relative">
                <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none"><Terminal size={100} /></div>
                <h2 className="text-xl text-teal-400 font-black italic tracking-tighter mb-2 flex items-center gap-2"><Terminal size={20}/> BACKEND_GO (API)</h2>
                <p className="text-gray-400 mb-6 text-sm font-mono text-[11px] uppercase tracking-widest">Semua file backend dibuat secara modular dengan Clean Architecture.</p>
                <div className="space-y-3 font-mono text-xs">
                   <div className="flex flex-col gap-1 border-l-2 border-teal-500/50 pl-4 py-1">
                     <strong className="text-white">/go-backend/main.go</strong>
                     <span className="text-gray-500">Logic perhitungan stat HP, Stamina, dan validasi Combo Buffer, dan Handler API Stateless (Gin).</span>
                   </div>
                   <div className="flex flex-col gap-1 border-l-2 border-teal-500/50 pl-4 py-1">
                     <strong className="text-white">/go-backend/Dockerfile</strong>
                     <span className="text-gray-500">Multi-stage build menggunakan Alpine untuk deployment yang ringan dan aman ke Cloud Run.</span>
                   </div>
                   <div className="flex flex-col gap-1 border-l-2 border-teal-500/50 pl-4 py-1">
                     <strong className="text-white">/go-backend/go.mod</strong>
                     <span className="text-gray-500">Module Go dan library gin-gonic.</span>
                   </div>
                </div>
              </div>

              <div className="bg-gray-900/40 p-6 rounded-lg border border-red-900/50 shadow-[0_0_15px_rgba(239,68,68,0.1)] relative">
                <div className="absolute top-0 right-0 p-4 opacity-10 pointer-events-none"><Gamepad size={100} /></div>
                <h2 className="text-xl text-red-500 font-black italic tracking-tighter mb-2 flex items-center gap-2"><Gamepad size={20}/> FRONTEND_PHASER</h2>
                <p className="text-gray-400 mb-6 text-sm font-mono text-[11px] uppercase tracking-widest">Aplikasi frontend di build menggunakan HTML5 dan Phaser 3 mentah.</p>
                <div className="space-y-3 font-mono text-xs">
                   <div className="flex flex-col gap-1 border-l-2 border-red-500/50 pl-4 py-1">
                     <strong className="text-white">/public/game/index.html</strong>
                     <span className="text-gray-500">Entry point HTML beserta import CDN Phaser 3.</span>
                   </div>
                   <div className="flex flex-col gap-1 border-l-2 border-red-500/50 pl-4 py-1">
                     <strong className="text-white">/public/game/js/game.js</strong>
                     <span className="text-gray-500">State machine game memuat Scene Boot, Main Menu, Game Core, implementasi UI bar HP, AI, dan sistem Combo.</span>
                   </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
