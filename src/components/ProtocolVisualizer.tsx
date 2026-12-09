import React, { useState, useEffect } from 'react';
import { Network, Lock, Compass, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Play, RefreshCw } from 'lucide-react';

export const ProtocolVisualizer: React.FC = () => {
  const [activePhase, setActivePhase] = useState<number>(1);
  const [playerX, setPlayerX] = useState<number>(3222);
  const [playerY, setPlayerY] = useState<number>(3218);
  const [facingDirection, setFacingDirection] = useState<string>('South');
  const [tickCounter, setTickCounter] = useState<number>(1482);
  const [tickProgress, setTickProgress] = useState<number>(0);
  const [isWalking, setIsWalking] = useState<boolean>(false);

  // 600ms Tick Cycle Loop Simulation
  useEffect(() => {
    const tickInterval = 600; // 600ms
    const stepInterval = 50;
    const interval = setInterval(() => {
      setTickProgress((prev) => {
        if (prev >= 100) {
          setTickCounter((t) => t + 1);
          return 0;
        }
        return prev + (stepInterval / tickInterval) * 100;
      });
    }, stepInterval);

    return () => clearInterval(interval);
  }, []);

  const handleMove = (dx: number, dy: number, dir: string) => {
    setPlayerX((x) => x + dx);
    setPlayerY((y) => y + dy);
    setFacingDirection(dir);
    setIsWalking(true);
    setTimeout(() => setIsWalking(false), 300);
  };

  const phases = [
    {
      id: 1,
      title: 'Phase 1: Handshake Opcode 14',
      badge: 'TCP Port 43594',
      clientPacket: 'Opcode 14 (Connect Request: 1 byte)',
      serverResponse: 'Byte 0 (OK) + Server Session Key (8-byte long)',
      description: 'Client verifies the server is listening for 718 game packets. The server generates a cryptographic session key seed.'
    },
    {
      id: 2,
      title: 'Phase 2: RSA Login Block & ISAAC Seeds',
      badge: 'Opcode 16 / 18',
      clientPacket: 'Opcode 16 + Rev 718 + Sub 1 + 4x32b ISAAC seeds + RSA(ServerKey, User, Pass)',
      serverResponse: 'Buffered in Netty HandshakeDecoder',
      description: 'Client encrypts user credentials using RSA. 128-bit pseudo-random ISAAC cipher seeds are shared for packet stream scrambling.'
    },
    {
      id: 3,
      title: 'Phase 3: Authentication Response',
      badge: 'Return Code 2',
      clientPacket: 'Awaiting server response...',
      serverResponse: 'Byte 2 (Login OK) + Rights (0=Player, 2=Admin) + Player Index ID (Short)',
      description: 'Server validates player database or saves. Returns success code 2, assigns world player index, and swaps to the active game packet pipeline.'
    },
    {
      id: 4,
      title: 'Phase 4: World Map Region (Opcode 67)',
      badge: 'XTEA Decryption',
      clientPacket: 'Client decodes map landscape using XTEA keys',
      serverResponse: 'Opcode 67 (Rebuild Normal Region: BaseX, BaseY + 4x32-bit keys per 64x64 zone)',
      description: 'Server transmits surrounding 4x4 regions. Client decrypts Index 5 landscape archives using the loaded OpenRS2 XTEA keys.'
    }
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      <div>
        <h2 className="text-xl font-bold text-neutral-100">
          Revision 718 Protocol &amp; Mobile Packet Engine
        </h2>
        <div className="flex items-center gap-2 text-xs text-neutral-400 mt-1">
          <span>600ms Tick World Cadence</span>
          <span aria-hidden="true">·</span>
          <span>128-bit ISAAC Cipher Streams</span>
          <span aria-hidden="true">·</span>
          <span>Mobile Touch Joystick Mapping</span>
        </div>
      </div>

      {/* Protocol Handshake Stepper */}
      <div className="border border-neutral-800 bg-neutral-900/30 rounded p-6 space-y-6">
        <div className="flex items-center justify-between">
          <span className="text-xs font-mono font-semibold text-neutral-400">718 LOGIN HANDSHAKE PIPELINE</span>
          <span className="text-xs font-mono text-amber-400">Opcode 14 → Opcode 16 → Return Code 2 → Opcode 67</span>
        </div>

        {/* Phase Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {phases.map((phase) => (
            <button
              key={phase.id}
              onClick={() => setActivePhase(phase.id)}
              className={`p-3 text-left rounded border transition-colors cursor-pointer ${
                activePhase === phase.id
                  ? 'bg-neutral-800/90 border-amber-400 text-white'
                  : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:bg-neutral-800/50'
              }`}
            >
              <div className="text-[10px] font-mono text-amber-400 font-semibold">{phase.badge}</div>
              <div className="text-xs font-medium text-neutral-200 mt-0.5 truncate">{phase.title}</div>
            </button>
          ))}
        </div>

        {/* Active Phase Details Card */}
        {(() => {
          const curr = phases[activePhase - 1];
          return (
            <div className="p-4 bg-neutral-950 border border-neutral-800 rounded space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-bold text-neutral-100">{curr.title}</h4>
                <span className="text-xs font-mono text-neutral-400">{curr.badge}</span>
              </div>

              <p className="text-xs text-neutral-300 leading-relaxed">{curr.description}</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
                <div className="p-3 bg-neutral-900/60 border border-neutral-800 rounded">
                  <span className="text-[10px] text-neutral-500 block mb-1">CLIENT TRANSMISSION</span>
                  <span className="text-amber-400 font-medium block truncate">{curr.clientPacket}</span>
                </div>
                <div className="p-3 bg-neutral-900/60 border border-neutral-800 rounded">
                  <span className="text-[10px] text-neutral-500 block mb-1">SERVER REACTION / PAYLOAD</span>
                  <span className="text-emerald-400 font-medium block truncate">{curr.serverResponse}</span>
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Interactive Mobile Touch Movement & 600ms Tick World Loop */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Mobile Joystick & Movement Controller */}
        <div className="border border-neutral-800 bg-neutral-900/30 rounded p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-neutral-300">VIRTUAL MOBILE JOYSTICK SIMULATOR</span>
            <span className="text-xs font-mono text-amber-400">Touch to Move</span>
          </div>

          <p className="text-xs text-neutral-400 leading-relaxed">
            On mobile devices, touches on the left viewport zone translate into walking direction packets dispatched during the 600ms tick cycle.
          </p>

          <div className="flex flex-col items-center justify-center p-6 bg-neutral-950 border border-neutral-800 rounded">
            {/* D-Pad Buttons */}
            <div className="grid grid-cols-3 gap-2 w-48">
              <div />
              <button
                onClick={() => handleMove(0, 1, 'North')}
                className="p-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 rounded flex items-center justify-center cursor-pointer transition-colors"
                title="Walk North"
              >
                <ArrowUp className="w-5 h-5 text-neutral-200" />
              </button>
              <div />

              <button
                onClick={() => handleMove(-1, 0, 'West')}
                className="p-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 rounded flex items-center justify-center cursor-pointer transition-colors"
                title="Walk West"
              >
                <ArrowLeft className="w-5 h-5 text-neutral-200" />
              </button>
              <div className="flex items-center justify-center font-mono text-xs text-amber-400 font-bold">
                {isWalking ? 'MOVE' : 'IDLE'}
              </div>
              <button
                onClick={() => handleMove(1, 0, 'East')}
                className="p-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 rounded flex items-center justify-center cursor-pointer transition-colors"
                title="Walk East"
              >
                <ArrowRight className="w-5 h-5 text-neutral-200" />
              </button>

              <div />
              <button
                onClick={() => handleMove(0, -1, 'South')}
                className="p-3 bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 rounded flex items-center justify-center cursor-pointer transition-colors"
                title="Walk South"
              >
                <ArrowDown className="w-5 h-5 text-neutral-200" />
              </button>
              <div />
            </div>

            <div className="mt-4 text-xs font-mono text-neutral-400">
              Facing: <span className="text-amber-400 font-semibold">{facingDirection}</span>
            </div>
          </div>
        </div>

        {/* Right: Live Packet Telemetry & 600ms World Tick Sync */}
        <div className="border border-neutral-800 bg-neutral-900/30 rounded p-6 space-y-4 font-mono text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-neutral-300">WORLD ENGINE TICK SYNCHRONIZER</span>
            <span className="text-amber-400">Tick #{tickCounter}</span>
          </div>

          {/* Tick Progress Gauge */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11px] text-neutral-400">
              <span>600ms World Cycle</span>
              <span className="tabular-nums">{Math.floor(tickProgress * 6)} ms / 600 ms</span>
            </div>
            <div className="w-full h-2 bg-neutral-950 border border-neutral-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-emerald-400 transition-all duration-75 ease-linear"
                style={{ width: `${tickProgress}%` }}
              />
            </div>
          </div>

          {/* Player Coordinate & Region Telemetry */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <div className="p-3 bg-neutral-950 border border-neutral-800 rounded">
              <span className="text-[10px] text-neutral-500 block">PLAYER WORLD COORDINATES</span>
              <span className="text-neutral-100 font-bold tabular-nums">X: {playerX}, Y: {playerY}</span>
            </div>

            <div className="p-3 bg-neutral-950 border border-neutral-800 rounded">
              <span className="text-[10px] text-neutral-500 block">REGION ID</span>
              <span className="text-amber-400 font-bold tabular-nums">
                {((playerX >> 6) << 8) | (playerY >> 6)}
              </span>
            </div>

            <div className="p-3 bg-neutral-950 border border-neutral-800 rounded">
              <span className="text-[10px] text-neutral-500 block">LOCAL CHUNK IN REGION</span>
              <span className="text-neutral-300 tabular-nums">
                ({playerX & 63}, {playerY & 63}) of 64×64
              </span>
            </div>

            <div className="p-3 bg-neutral-950 border border-neutral-800 rounded">
              <span className="text-[10px] text-neutral-500 block">PACKET FLUSH STATE</span>
              <span className="text-emerald-400">Synchronized</span>
            </div>
          </div>

          <div className="p-3 bg-neutral-950 border border-neutral-800 rounded text-[11px] text-neutral-400 leading-relaxed">
            <strong className="text-neutral-200">How 718 World Updating Works:</strong> Every 600ms, the server processes movements from all players, updates NPC movement queues, runs combat timers, and flushes a single compressed Player Updating Packet (GPI) to every connected mobile client.
          </div>
        </div>
      </div>
    </div>
  );
};
