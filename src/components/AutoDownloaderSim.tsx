import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, AlertTriangle, CheckCircle, ShieldCheck, HardDrive, Smartphone } from 'lucide-react';

export const AutoDownloaderSim: React.FC = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState<'idle' | 'checking' | 'connecting' | 'downloading' | 'verifying' | 'extracting' | 'ready'>('idle');
  const [downloadedBytes, setDownloadedBytes] = useState(0);
  const totalBytes = 142 * 1024 * 1024; // 142 MB Revision 718 compressed disk
  const [downloadSpeed, setDownloadSpeed] = useState(1); // multiplier
  const [simulateError, setSimulateError] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Sector grid demo (50 sectors)
  const [sectorsWritten, setSectorsWritten] = useState(0);

  useEffect(() => {
    let interval: any = null;
    if (isRunning && !errorMessage) {
      interval = setInterval(() => {
        setProgress((prev) => {
          if (simulateError && prev > 45 && prev < 55) {
            setIsRunning(false);
            setErrorMessage('Simulated Wi-Fi dropped connection. Auto-resuming with HTTP Range headers...');
            return prev;
          }

          if (prev < 5) {
            setStage('checking');
            return prev + 1;
          } else if (prev < 15) {
            setStage('connecting');
            return prev + 1;
          } else if (prev < 80) {
            setStage('downloading');
            const step = 1.5 * downloadSpeed;
            const nextVal = Math.min(80, prev + step);
            setDownloadedBytes(Math.floor((nextVal / 80) * totalBytes));
            setSectorsWritten(Math.floor((nextVal / 80) * 50));
            return nextVal;
          } else if (prev < 90) {
            setStage('verifying');
            return prev + 1;
          } else if (prev < 99) {
            setStage('extracting');
            setSectorsWritten(50);
            return prev + 1;
          } else {
            setStage('ready');
            setIsRunning(false);
            return 100;
          }
        });
      }, 100);
    }
    return () => clearInterval(interval);
  }, [isRunning, downloadSpeed, simulateError, errorMessage]);

  const handleStart = () => {
    setErrorMessage(null);
    setIsRunning(true);
    if (stage === 'idle' || stage === 'ready') {
      setProgress(0);
      setDownloadedBytes(0);
      setSectorsWritten(0);
      setStage('checking');
    }
  };

  const handlePause = () => setIsRunning(false);

  const handleReset = () => {
    setIsRunning(false);
    setProgress(0);
    setDownloadedBytes(0);
    setSectorsWritten(0);
    setStage('idle');
    setErrorMessage(null);
  };

  const stageLabels = {
    idle: 'Ready to Start Cache Check',
    checking: 'Stage 1/6: Verifying local storage directory...',
    connecting: 'Stage 2/6: Connecting to OpenRS2 / CDN server...',
    downloading: 'Stage 3/6: Streaming 718 compressed cache archive...',
    verifying: 'Stage 4/6: Calculating SHA-256 & CRC32 checksums...',
    extracting: 'Stage 5/6: Unpacking 520-byte sectors to main_file_cache.dat2...',
    ready: 'Stage 6/6: Master Index 255 Verified! Launching OpenGL Surface.'
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      <div>
        <h2 className="text-xl font-bold text-neutral-100">
          Mobile AutoCacheDownloader Simulation
        </h2>
        <div className="flex items-center gap-2 text-xs text-neutral-400 mt-1">
          <span>Non-Blocking Background Thread</span>
          <span aria-hidden="true">·</span>
          <span>UI Thread Safe</span>
          <span aria-hidden="true">·</span>
          <span>Resumable Chunk Streaming</span>
        </div>
      </div>

      {/* Main Interactive Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Columns: Downloader Console & Progress */}
        <div className="lg:col-span-2 border border-neutral-800 bg-neutral-900/30 rounded p-6 space-y-6">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-semibold text-neutral-400">STATUS MACHINE</span>
            <span className="text-xs font-mono text-amber-400 font-medium">
              {stageLabels[stage]}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-neutral-400">Total Progress</span>
              <span className="text-amber-400 font-bold tabular-nums">{Math.floor(progress)}%</span>
            </div>
            <div className="w-full h-3 bg-neutral-950 border border-neutral-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-amber-400 transition-all duration-150 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] font-mono text-neutral-500">
              <span>{(downloadedBytes / (1024 * 1024)).toFixed(1)} MB / {(totalBytes / (1024 * 1024)).toFixed(1)} MB</span>
              <span>Speed: {isRunning ? (downloadSpeed * 3.8).toFixed(1) : '0.0'} MB/s</span>
            </div>
          </div>

          {/* Simulated Error Message */}
          {errorMessage && (
            <div className="flex items-start gap-2.5 p-3 bg-rose-950/30 border border-rose-900/50 rounded text-xs text-rose-300">
              <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <div>
                <p className="font-semibold">Network Interrupt Handled</p>
                <p className="mt-0.5 text-rose-400/90">{errorMessage}</p>
                <button
                  onClick={() => {
                    setErrorMessage(null);
                    setIsRunning(true);
                  }}
                  className="mt-2 px-2.5 py-1 bg-rose-900/60 hover:bg-rose-900 rounded text-xs text-white font-medium cursor-pointer"
                >
                  Resume Download Stream
                </button>
              </div>
            </div>
          )}

          {/* Controls */}
          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-neutral-800">
            <div className="flex items-center gap-2">
              {!isRunning ? (
                <button
                  onClick={handleStart}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-neutral-950 bg-amber-400 hover:bg-amber-300 rounded cursor-pointer transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>{progress > 0 && progress < 100 ? 'Resume' : 'Start Simulation'}</span>
                </button>
              ) : (
                <button
                  onClick={handlePause}
                  className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-neutral-200 bg-neutral-800 hover:bg-neutral-700 rounded cursor-pointer transition-colors"
                >
                  <Pause className="w-3.5 h-3.5" />
                  <span>Pause</span>
                </button>
              )}

              <button
                onClick={handleReset}
                className="flex items-center gap-1.5 px-3 py-2 text-xs text-neutral-400 hover:text-white bg-neutral-900 border border-neutral-800 rounded cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="flex items-center gap-3 text-xs">
              <span className="text-neutral-400">Speed:</span>
              {[1, 2, 4].map((s) => (
                <button
                  key={s}
                  onClick={() => setDownloadSpeed(s)}
                  className={`px-2 py-1 rounded font-mono text-[11px] ${
                    downloadSpeed === s ? 'bg-neutral-800 text-amber-400 border border-neutral-700' : 'text-neutral-500 hover:text-neutral-300'
                  }`}
                >
                  {s}x
                </button>
              ))}

              <label className="flex items-center gap-1.5 text-xs text-neutral-400 ml-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={simulateError}
                  onChange={(e) => setSimulateError(e.target.checked)}
                  className="rounded border-neutral-800 text-amber-500 focus:ring-0"
                />
                <span>Simulate Drop</span>
              </label>
            </div>
          </div>

          {/* Sector Allocation Mini-Grid */}
          <div className="space-y-2 pt-2">
            <div className="flex items-center justify-between text-xs font-mono">
              <span className="text-neutral-400">Sector Buffer Allocation (main_file_cache.dat2)</span>
              <span className="text-neutral-400 tabular-nums">{sectorsWritten} / 50 sample sectors</span>
            </div>
            <div className="grid grid-cols-10 gap-1.5 p-3 bg-neutral-950 border border-neutral-800 rounded">
              {Array.from({ length: 50 }).map((_, i) => (
                <div
                  key={i}
                  className={`h-4 rounded-xs transition-colors duration-200 ${
                    i < sectorsWritten ? 'bg-amber-400/90' : 'bg-neutral-800/40'
                  }`}
                  title={`Sector #${i * 128} (520 bytes)`}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Architectural Highlights */}
        <div className="border border-neutral-800 bg-neutral-900/30 rounded p-6 space-y-4 text-xs">
          <div className="text-xs font-mono text-neutral-400 font-semibold uppercase">
            Why This Design Matters on Android
          </div>

          <div className="space-y-4 text-neutral-300 leading-relaxed">
            <div className="flex items-start gap-2.5">
              <Smartphone className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-neutral-100">Zero UI Thread Jitter (ANR Safe)</p>
                <p className="text-neutral-400 text-[11px] mt-0.5">
                  Downloading 140MB+ over standard sockets on Android's main looper triggers Application Not Responding (ANR) dialogs. Chronos 718 uses background workers with main-looper progress dispatches.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <HardDrive className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-neutral-100">Scoped Storage Compatible</p>
                <p className="text-neutral-400 text-[11px] mt-0.5">
                  Targeting Android SDK 34 strictly forbids writing to arbitrary SD card root paths. The cache stores in <code className="text-neutral-200">context.getExternalFilesDir()</code> which requires zero dangerous runtime permissions.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-neutral-100">Zip Slip Traversal Protection</p>
                <p className="text-neutral-400 text-[11px] mt-0.5">
                  Every zip entry extracts strictly after verifying canonical path prefixes, ensuring custom community cache archives cannot escape the sandbox.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
