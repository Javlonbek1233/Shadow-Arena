import React, { useEffect, useRef, useState } from 'react';
import Phaser from 'phaser';
import GameScene from './game/GameScene';
import { io } from 'socket.io-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { Swords, Shield, Trophy, Users, MessageSquare, ShoppingBag, Gift, Zap, ShieldAlert, Cpu } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

import { Toaster } from '@/components/ui/sonner';
import { toast } from 'sonner';

const socket = io();

export default function App() {
  const gameRef = useRef<HTMLDivElement>(null);
  const [gameState, setGameState] = useState<'lobby' | 'matchmaking' | 'playing'>('lobby');
  const [selectedChar, setSelectedChar] = useState<'blue' | 'pink'>('blue');
  const [matchData, setMatchData] = useState<any>(null);
  const [messages, setMessages] = useState<{user: string, text: string}[]>([]);
  const [chatInp, setChatInp] = useState('');

  useEffect(() => {
    socket.on('match_found', (data) => {
      setMatchData(data);
      setGameState('playing');
    });

    return () => {
      socket.off('match_found');
    };
  }, []);

  useEffect(() => {
    if (gameState === 'playing' && gameRef.current && matchData) {
      const config: Phaser.Types.Core.GameConfig = {
        type: Phaser.AUTO,
        width: 800,
        height: 600,
        parent: gameRef.current,
        physics: {
          default: 'arcade',
          arcade: {
            gravity: { y: 300, x: 0 },
            debug: false,
          },
        },
        scene: [GameScene],
      };

      const game = new Phaser.Game(config);
      game.scene.start('GameScene', { 
        socket, 
        roomId: matchData.roomId, 
        players: matchData.players,
        myId: socket.id 
      });

      return () => {
        game.destroy(true);
      };
    }
  }, [gameState, matchData]);

  const startMatchmaking = () => {
    setGameState('matchmaking');
    socket.emit('join_matchmaking', { character: selectedChar, name: 'CyberVoid' });
  };

  const handleSendChat = () => {
    if (!chatInp) return;
    setMessages(prev => [...prev, { user: 'Me', text: chatInp }]);
    setChatInp('');
  };

  return (
    <div className="min-h-screen bg-[#050508] text-white font-sans selection:bg-cyan-500/30 overflow-hidden relative flex flex-col">
      <Toaster theme="dark" position="top-center" />
      
      {/* Background Cyber Grid */}
      <div className="absolute inset-0 opacity-10 pointer-events-none cyber-grid" />
      <div className="absolute inset-0 bg-radial-at-t from-[#1a1a2e] to-transparent opacity-50 pointer-events-none" />

      {/* Decorative Corners */}
      <div className="absolute top-0 left-0 w-24 h-24 border-t-2 border-l-2 border-cyan-400/30 m-2 pointer-events-none z-50"></div>
      <div className="absolute top-0 right-0 w-24 h-24 border-t-2 border-r-2 border-magenta-400/30 m-2 pointer-events-none z-50"></div>
      <div className="absolute bottom-0 left-0 w-24 h-24 border-b-2 border-l-2 border-magenta-400/30 m-2 pointer-events-none z-50"></div>
      <div className="absolute bottom-0 right-0 w-24 h-24 border-b-2 border-r-2 border-cyan-400/30 m-2 pointer-events-none z-50"></div>

      <AnimatePresence mode="wait">
        {gameState === 'lobby' && (
          <motion.div 
            key="lobby"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col h-full"
          >
            {/* Header */}
            <header className="h-16 border-b border-cyan-500/30 bg-black/40 backdrop-blur-md flex items-center justify-between px-8 z-10 shrink-0">
              <div className="flex items-center gap-4 w-1/3">
                <div className="w-10 h-10 border border-cyan-400 bg-cyan-400/20 flex items-center justify-center font-bold text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]">LV 42</div>
                <div>
                  <div className="text-xs uppercase tracking-widest text-cyan-500/70 font-semibold italic">GHOST_PROTOCOL</div>
                  <div className="w-32 h-1.5 bg-gray-800 mt-1">
                    <div className="h-full bg-cyan-400 w-3/4 shadow-[0_0_8px_rgba(34,211,238,0.8)]"></div>
                  </div>
                </div>
              </div>

              <div className="w-1/3 flex justify-center">
                <h1 className="text-3xl font-black italic tracking-tighter text-white">
                  SHADOW<span className="text-cyan-400 underline decoration-magenta-500 underline-offset-4">ARENA</span>
                </h1>
              </div>

              <div className="flex items-center justify-end gap-6 w-1/3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-cyan-500 font-mono">CREDITS:</span>
                  <span className="text-sm font-bold text-white tracking-wider">12,450.00</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-magenta-500 font-mono">CORE:</span>
                  <span className="text-sm font-bold text-white tracking-wider">520</span>
                </div>
                <div className="w-8 h-8 rounded-full border border-white/20 bg-gray-800 overflow-hidden">
                  <Avatar className="w-full h-full">
                    <AvatarImage src="https://api.dicebear.com/7.x/pixel-art/svg?seed=Shadow" />
                  </Avatar>
                </div>
              </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex gap-4 p-4 relative z-10 overflow-hidden">
              {/* Left Panel: Social & Chat */}
              <aside className="w-72 flex flex-col gap-4">
                <div className="flex-1 bg-black/60 border border-cyan-500/20 backdrop-blur-md p-4 flex flex-col">
                  <div className="flex items-center justify-between mb-4 border-b border-white/10 pb-2">
                    <span className="text-xs font-bold tracking-widest uppercase">Friends</span>
                    <span className="text-[10px] text-cyan-400 bg-cyan-400/10 px-1.5 py-0.5">12 ONLINE</span>
                  </div>
                  <ScrollArea className="flex-1">
                    <div className="space-y-3 p-1">
                      <div className="flex items-center gap-3 opacity-90">
                        <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]"></div>
                        <span className="text-sm font-medium">Zero_Cool</span>
                        <span className="text-[10px] text-cyan-500/50 ml-auto">In Queue</span>
                      </div>
                      <div className="flex items-center gap-3 opacity-90">
                        <div className="w-2 h-2 rounded-full bg-green-500 shadow-[0_0_8px_#22c55e]"></div>
                        <span className="text-sm font-medium">Acid_Burn</span>
                        <span className="text-[10px] text-cyan-500/50 ml-auto">In Match</span>
                      </div>
                      <div className="flex items-center gap-3 opacity-50">
                        <div className="w-2 h-2 rounded-full bg-gray-500"></div>
                        <span className="text-sm font-medium">CerealKiller</span>
                        <span className="text-[10px] text-gray-500 ml-auto font-mono">Offline</span>
                      </div>
                    </div>
                  </ScrollArea>
                  
                  <div className="mt-4 pt-4 border-t border-white/5">
                    <div className="text-[10px] text-cyan-500 uppercase tracking-tighter mb-2 font-bold flex items-center gap-2">
                       <MessageSquare size={10} /> System Transmission
                    </div>
                    <ScrollArea className="h-40 bg-black/40 p-2 border-l-2 border-magenta-500">
                      <div className="space-y-1">
                        {messages.length === 0 && (
                          <p className="text-[11px] text-white/40 italic">No incoming transmissions...</p>
                        )}
                        {messages.map((m, i) => (
                          <p key={i} className="text-[11px]">
                            <span className="text-cyan-400">{m.user}:</span> {m.text}
                          </p>
                        ))}
                      </div>
                    </ScrollArea>
                    <div className="mt-2 flex gap-2">
                       <input 
                         value={chatInp}
                         onChange={e => setChatInp(e.target.value)}
                         onKeyDown={e => e.key === 'Enter' && handleSendChat()}
                         placeholder="Type here..."
                         className="flex-1 bg-white/5 border border-white/10 px-2 py-1 text-[11px] focus:outline-none focus:border-cyan-500"
                       />
                       <Button size="icon" className="h-7 w-7 bg-cyan-500 rounded-none hover:bg-cyan-400" onClick={handleSendChat}><ShieldAlert size={12} /></Button>
                    </div>
                  </div>
                </div>
              </aside>

              {/* Center Section: Hero Selection */}
              <div className="flex-1 flex flex-col items-center justify-between py-4">
                <div className="relative group perspective-[1000px]">
                  <motion.div 
                    initial={{ rotateY: -20 }}
                    whileHover={{ rotateY: 0 }}
                    transition={{ type: 'spring', stiffness: 100 }}
                    className="w-72 h-96 bg-gradient-to-t from-cyan-500/20 to-transparent relative border-x border-cyan-500/10 flex items-end justify-center p-4"
                  >
                    <div className={`w-full h-full border-2 transition-all duration-500 relative flex items-center justify-center ${selectedChar === 'blue' ? 'border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.3)] bg-cyan-400/5' : 'border-purple-400 shadow-[0_0_20px_rgba(168,85,247,0.3)] bg-purple-400/5'}`}>
                      <div className="absolute inset-0 bg-[repeating-linear-gradient(transparent,transparent_2px,rgba(0,242,255,0.05)_3px)]"></div>
                      <div className="absolute top-4 left-4 text-[10px] text-white/50 font-mono tracking-tighter italic">UNIT: {selectedChar.toUpperCase()}</div>
                      
                      <div className={`w-40 h-64 ${selectedChar === 'blue' ? 'bg-cyan-500/20' : 'bg-purple-500/20'} border border-white/10 relative overflow-hidden`}>
                         <div className="absolute bottom-4 left-4 right-4 h-1 bg-white/20">
                            <motion.div className={`h-full ${selectedChar === 'blue' ? 'bg-cyan-400' : 'bg-purple-400'}`} initial={{ width: "100%" }} />
                         </div>
                      </div>

                      <div className="absolute -bottom-8 left-0 right-0 text-center">
                        <h2 className="text-3xl font-black italic tracking-widest text-white uppercase">{selectedChar === 'blue' ? 'Nitro-V7' : 'Wraith-X'}</h2>
                        <p className={`text-xs uppercase font-mono tracking-[0.2em] ${selectedChar === 'blue' ? 'text-cyan-400' : 'text-purple-400'}`}>
                          {selectedChar === 'blue' ? 'Heavy Striker Class' : 'Assault Infiltrator'}
                        </p>
                      </div>
                    </div>
                  </motion.div>
                </div>

                <div className="flex flex-col items-center gap-8">
                  <div className="flex gap-4">
                    <Button 
                      onClick={() => setSelectedChar('blue')}
                      variant="outline"
                      className={`h-12 w-32 rounded-none border-2 tracking-[0.2em] font-bold ${selectedChar === 'blue' ? 'bg-cyan-500 border-cyan-500 text-black shadow-[0_0_20px_rgba(34,211,238,0.5)]' : 'border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/10'}`}
                    >
                      DEFENDER
                    </Button>
                    <Button 
                      onClick={() => setSelectedChar('pink')}
                      variant="outline"
                      className={`h-12 w-32 rounded-none border-2 tracking-[0.2em] font-bold ${selectedChar === 'pink' ? 'bg-purple-500 border-purple-500 text-black shadow-[0_0_20px_rgba(168,85,247,0.5)]' : 'border-purple-500/30 text-purple-400 hover:bg-purple-500/10'}`}
                    >
                      STRIKER
                    </Button>
                  </div>

                  <button 
                    onClick={startMatchmaking}
                    className="px-20 py-4 bg-transparent border-2 border-cyan-400 text-cyan-400 font-black text-2xl uppercase tracking-[0.4em] hover:bg-cyan-400 hover:text-black transition-all shadow-[0_0_30px_rgba(34,211,238,0.2)] italic group"
                  >
                    FIND <span className="group-hover:translate-x-1 transition-transform inline-block">BATTLE</span>
                  </button>
                </div>
              </div>

              {/* Right Panel: Leaderboard & Missions */}
              <aside className="w-72 flex flex-col gap-4">
                <div className="bg-black/60 border border-magenta-500/20 backdrop-blur-md p-4">
                  <div className="text-xs font-bold tracking-widest uppercase mb-4 border-b border-white/10 pb-2 flex items-center gap-2">
                     <Trophy size={14} className="text-yellow-500" /> Leaderboard
                  </div>
                  <div className="space-y-4">
                    {[1, 2, 42].map((rank, i) => (
                      <div key={rank} className={`flex items-center justify-between text-xs p-2 transition-colors ${rank === 42 ? 'bg-cyan-400/10 border-l-2 border-cyan-400' : 'hover:bg-white/5'}`}>
                        <span className={`${rank === 1 ? 'text-magenta-400' : 'text-white/50'} font-bold font-mono`}>{rank < 10 ? `0${rank}` : rank}</span>
                        <span className="flex-1 ml-4 font-bold tracking-tight uppercase">{rank === 42 ? 'GHOST_PROTOCOL' : `X_KILLER_${rank}`}</span>
                        <span className="font-mono text-white/50">{(30 - i * 5).toFixed(1)}K</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex-1 bg-black/60 border border-cyan-500/20 backdrop-blur-md p-4 flex flex-col">
                  <div className="text-xs font-bold tracking-widest uppercase mb-4 border-b border-white/10 pb-2">Daily Objectives</div>
                  <ScrollArea className="flex-1 pr-2">
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] font-mono tracking-widest">
                          <span className="uppercase">Eliminate Hostiles</span>
                          <span className="text-cyan-400">7/10</span>
                        </div>
                        <div className="h-1.5 bg-white/5 overflow-hidden">
                          <motion.div className="h-full bg-cyan-500 shadow-[0_0_10px_#06b6d4]" initial={{ width: 0 }} animate={{ width: "70%" }} />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-[10px] font-mono tracking-widest">
                          <span className="uppercase">Ranked Success</span>
                          <span className="text-magenta-400">1/3</span>
                        </div>
                        <div className="h-1.5 bg-white/5 overflow-hidden">
                          <motion.div className="h-full bg-magenta-500 shadow-[0_0_10px_#a855f7]" initial={{ width: 0 }} animate={{ width: "33%" }} />
                        </div>
                      </div>
                    </div>
                  </ScrollArea>
                  <div className="mt-8 border-t border-white/10 pt-4">
                      <div className="p-4 bg-white/5 border border-dashed border-white/20 text-center cursor-pointer hover:bg-white/10 transition-colors group">
                          <div className="text-[10px] text-gray-500 uppercase mb-1 font-bold">Login Streak</div>
                          <div className="text-xl font-black text-yellow-500 italic flex items-center justify-center gap-2">
                            7 DAYS <Gift size={16} className="group-hover:scale-125 transition-transform" />
                          </div>
                      </div>
                  </div>
                </div>
              </aside>
            </main>

            {/* Footer Navigation */}
            <footer className="h-20 bg-black/80 border-t border-cyan-500/30 backdrop-blur-xl flex items-center justify-center shrink-0 z-20">
              <nav className="flex h-full w-full max-w-5xl">
                {[
                  { id: '01', label: 'ARMORY', icon: ShoppingBag },
                  { id: '02', label: 'ARENA', icon: Swords, active: true },
                  { id: '03', label: 'SKILLS', icon: Zap },
                  { id: '04', label: 'SHOP', icon: ShoppingBag },
                  { id: '05', label: 'RANKED', icon: Trophy },
                  { id: '06', label: 'SYSTEM', icon: Cpu }
                ].map((item) => (
                  <button 
                    key={item.id}
                    className={`flex-1 h-full flex flex-col items-center justify-center border-x border-white/5 transition-all group ${item.active ? 'bg-cyan-500/10 text-cyan-400 border-t-2 border-t-cyan-500' : 'text-gray-500 hover:bg-white/5 hover:text-white'}`}
                  >
                    <div className={`text-[10px] font-mono tracking-widest mb-1 ${item.active ? 'text-cyan-400' : 'text-gray-600'}`}>{item.id}</div>
                    <div className="text-xs font-black italic tracking-[0.2em]">{item.label}</div>
                  </button>
                ))}
              </nav>
            </footer>
          </motion.div>
        )}

        {gameState === 'matchmaking' && (
          <motion.div 
            key="matchmaking"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black"
          >
            <div className="relative">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
                className="w-64 h-64 border-2 border-dashed border-cyan-500/30 rounded-full"
              />
              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ duration: 5, repeat: Infinity, ease: 'linear' }}
                className="absolute inset-0 w-64 h-64 border-2 border-cyan-500 rounded-full border-t-transparent border-b-transparent p-4 shadow-[0_0_50px_rgba(6,182,212,0.5)]"
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <p className="text-xs font-mono text-cyan-400 animate-pulse">SEARCHING FOR OPPONENTS</p>
                <p className="text-3xl font-black italic">ARENA 7</p>
              </div>
            </div>
            <Button 
               variant="ghost" 
               className="mt-12 text-white/50 hover:text-white"
               onClick={() => setGameState('lobby')}
            >
              ABORT MISSION
            </Button>
          </motion.div>
        )}

        {gameState === 'playing' && (
          <motion.div 
            key="playing"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black"
          >
            <div ref={gameRef} className="border-4 border-white/10 shadow-2xl shadow-cyan-500/20" />
            <div className="absolute top-6 left-6 right-6 flex justify-between pointer-events-none">
              <div className="space-y-2">
                <p className="text-xs font-mono text-cyan-400">PLAYER // ID: {socket.id?.substring(0,6)}</p>
                <div className="w-64 h-4 bg-white/5 border border-white/10">
                   <motion.div className="h-full bg-cyan-500 shadow-[0_0_15px_rgba(6,182,212,0.8)]" initial={{ width: "100%" }} />
                </div>
              </div>
              <div className="text-center">
                 <p className="text-4xl font-black italic italic">VS</p>
              </div>
              <div className="space-y-2 text-right">
                <p className="text-xs font-mono text-purple-400">OPPONENT // TARGET_LOCKED</p>
                <div className="w-64 h-4 bg-white/5 border border-white/10 flex justify-end">
                   <motion.div className="h-full bg-purple-500 shadow-[0_0_15px_rgba(168,85,247,0.8)]" initial={{ width: "100%" }} />
                </div>
              </div>
            </div>
            <Button 
              className="absolute bottom-6 h-12 px-8 bg-red-500/20 border border-red-500/50 text-red-500 hover:bg-red-500 hover:text-black transition-all"
              onClick={() => setGameState('lobby')}
            >
              FORFEIT MATCH
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
