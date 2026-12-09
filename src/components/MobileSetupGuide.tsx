import React, { useState } from 'react';
import { Terminal, Copy, Check, Smartphone, Cloud, Cpu, BookOpen, Layers } from 'lucide-react';

export const MobileSetupGuide: React.FC = () => {
  const [activeGuideTab, setActiveGuideTab] = useState<'acode' | 'termux' | 'github' | 'limitations'>('acode');
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const handleCopyCmd = (cmd: string, idx: number) => {
    navigator.clipboard.writeText(cmd);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const copyButton = (cmd: string, idx: number) => (
    <button
      onClick={() => handleCopyCmd(cmd, idx)}
      className="flex items-center gap-1 text-[11px] text-amber-400 hover:text-amber-300 font-mono cursor-pointer"
    >
      {copiedIndex === idx ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
      <span>{copiedIndex === idx ? 'Copied' : 'Copy'}</span>
    </button>
  );

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      <div>
        <h2 className="text-xl font-bold text-neutral-100">
          Mobile Developer Setup &amp; Build Toolchains
        </h2>
        <div className="flex items-center gap-2 text-xs text-neutral-400 mt-1">
          <span>Acode &amp; Android Builder</span>
          <span aria-hidden="true">·</span>
          <span>Termux CLI</span>
          <span aria-hidden="true">·</span>
          <span>GitHub Actions Cloud CI/CD</span>
        </div>
      </div>

      {/* Guide Navigation */}
      <div className="flex items-center gap-2 border-b border-neutral-800 pb-2 text-xs font-medium">
        <button
          onClick={() => setActiveGuideTab('acode')}
          className={`px-3 py-1.5 rounded cursor-pointer transition-colors ${
            activeGuideTab === 'acode' ? 'bg-neutral-800 text-amber-400 font-semibold' : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          1. Acode &amp; Android Builder
        </button>
        <button
          onClick={() => setActiveGuideTab('termux')}
          className={`px-3 py-1.5 rounded cursor-pointer transition-colors ${
            activeGuideTab === 'termux' ? 'bg-neutral-800 text-amber-400 font-semibold' : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          2. Termux Toolchains (JDK &amp; Python)
        </button>
        <button
          onClick={() => setActiveGuideTab('github')}
          className={`px-3 py-1.5 rounded cursor-pointer transition-colors ${
            activeGuideTab === 'github' ? 'bg-neutral-800 text-amber-400 font-semibold' : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          3. GitHub Actions Cloud CI/CD
        </button>
        <button
          onClick={() => setActiveGuideTab('limitations')}
          className={`px-3 py-1.5 rounded cursor-pointer transition-colors ${
            activeGuideTab === 'limitations' ? 'bg-neutral-800 text-amber-400 font-semibold' : 'text-neutral-400 hover:text-neutral-200'
          }`}
        >
          4. Realistic Limits &amp; Expansion
        </button>
      </div>

      {/* Tab 1: Acode + Android Builder */}
      {activeGuideTab === 'acode' && (
        <div className="border border-neutral-800 bg-neutral-900/30 rounded p-6 space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-base font-bold text-neutral-100">
                Editing &amp; Compiling On-Device with Acode + Android Builder
              </h3>
              <p className="text-xs text-neutral-400 mt-1">
                Acode is a powerful Android code editor. The Android Builder plugin allows building .apk files directly inside Android without needing a laptop.
              </p>
            </div>
            <Smartphone className="w-5 h-5 text-amber-400 shrink-0" />
          </div>

          <div className="space-y-4 text-xs text-neutral-300">
            <div className="p-4 bg-neutral-950 border border-neutral-800 rounded space-y-2">
              <span className="font-semibold text-neutral-100 block">Step 1: Install Acode &amp; Storage Permission</span>
              <p className="text-neutral-400">
                Install <strong>Acode - code editor | FOSS</strong> from F-Droid (preferred) or Google Play. Ensure you grant full storage access when prompted so Acode can access your project folders.
              </p>
            </div>

            <div className="p-4 bg-neutral-950 border border-neutral-800 rounded space-y-2">
              <span className="font-semibold text-neutral-100 block">Step 2: Install Android Builder Plugin in Acode</span>
              <p className="text-neutral-400">
                Open Acode &rarr; Tap the bottom-left settings menu &rarr; <strong>Plugins</strong> &rarr; Search for <strong>Android Builder</strong> &rarr; Install and restart Acode.
              </p>
            </div>

            <div className="p-4 bg-neutral-950 border border-neutral-800 rounded space-y-2">
              <span className="font-semibold text-neutral-100 block">Step 3: Point Android Builder to Project Root</span>
              <p className="text-neutral-400">
                When you open the project in Acode, open the folder <code className="text-amber-400">android-client/</code>. The included <code className="text-neutral-200">build.gradle</code> and <code className="text-neutral-200">settings.gradle</code> are organized precisely in standard Gradle multi-project format, so Android Builder automatically detects module <code className="text-neutral-200">:app</code> and assembles your debug APK.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Termux Toolchains */}
      {activeGuideTab === 'termux' && (
        <div className="border border-neutral-800 bg-neutral-900/30 rounded p-6 space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-base font-bold text-neutral-100">
                Termux Command-Line Environment Setup
              </h3>
              <p className="text-xs text-neutral-400 mt-1">
                Termux provides a real Linux environment on Android to run the OpenRS2 cache fetcher, verify hashes, and run local test loops.
              </p>
            </div>
            <Terminal className="w-5 h-5 text-amber-400 shrink-0" />
          </div>

          <div className="space-y-4 text-xs">
            {/* Step 1 */}
            <div className="p-4 bg-neutral-950 border border-neutral-800 rounded space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-neutral-200">1. Install Required Toolchains (Java 17, Python, Git)</span>
                {copyButton('pkg update && pkg upgrade -y && pkg install -y git python openjdk-17 curl jq zip unzip', 1)}
              </div>
              <pre className="p-2.5 bg-neutral-900 rounded font-mono text-[11px] text-neutral-300 overflow-x-auto whitespace-pre">
                pkg update && pkg upgrade -y && pkg install -y git python openjdk-17 curl jq zip unzip
              </pre>
            </div>

            {/* Step 2 */}
            <div className="p-4 bg-neutral-950 border border-neutral-800 rounded space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-neutral-200">2. Grant Termux Storage Access</span>
                {copyButton('termux-setup-storage', 2)}
              </div>
              <pre className="p-2.5 bg-neutral-900 rounded font-mono text-[11px] text-neutral-300 overflow-x-auto whitespace-pre">
                termux-setup-storage
              </pre>
            </div>

            {/* Step 3 */}
            <div className="p-4 bg-neutral-950 border border-neutral-800 rounded space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-neutral-200">3. Run OpenRS2 Cache &amp; XTEA Fetcher</span>
                {copyButton('python3 cache-tools/fetch_openrs2_cache.py --download-all', 3)}
              </div>
              <pre className="p-2.5 bg-neutral-900 rounded font-mono text-[11px] text-neutral-300 overflow-x-auto whitespace-pre">
                python3 cache-tools/fetch_openrs2_cache.py --download-all
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: GitHub Actions Cloud CI */}
      {activeGuideTab === 'github' && (
        <div className="border border-neutral-800 bg-neutral-900/30 rounded p-6 space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-base font-bold text-neutral-100">
                GitHub Actions: Cloud Compilation When Mobile Hits Hardware Limits
              </h3>
              <p className="text-xs text-neutral-400 mt-1">
                Full Android NDK C++ compilation and multi-gigabyte Gradle daemons can exhaust mobile phone RAM. Pushing your repository to GitHub builds the APK on an Ubuntu cloud server automatically.
              </p>
            </div>
            <Cloud className="w-5 h-5 text-amber-400 shrink-0" />
          </div>

          <div className="space-y-4 text-xs">
            <div className="p-4 bg-neutral-950 border border-neutral-800 rounded space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-neutral-200">Push to GitHub From Phone (Termux)</span>
                {copyButton('git add . && git commit -m "Update Chronos 718" && git push origin main', 4)}
              </div>
              <pre className="p-2.5 bg-neutral-900 rounded font-mono text-[11px] text-neutral-300 overflow-x-auto whitespace-pre">
                git add . && git commit -m "Update Chronos 718" && git push origin main
              </pre>
            </div>

            <div className="p-4 bg-neutral-950 border border-neutral-800 rounded space-y-3 text-neutral-300">
              <span className="font-semibold text-neutral-100 block">How the Cloud Build Pipeline Operates:</span>
              <ol className="list-decimal list-inside space-y-1.5 text-neutral-400 leading-relaxed">
                <li>GitHub detects your commit in <code className="text-neutral-200">android-client/</code>.</li>
                <li>Spins up a 64-bit Ubuntu runner with 16 GB RAM and fast NVMe storage.</li>
                <li>Installs Eclipse Temurin JDK 17, Android SDK 34, Build Tools 34.0.0, and CMake 3.22.</li>
                <li>Executes <code className="text-neutral-200">./gradlew assembleDebug</code> in the background.</li>
                <li>Uploads <code className="text-amber-400 font-mono">Chronos718-Mobile-Debug-APK.zip</code> directly to your GitHub Actions Artifacts tab!</li>
              </ol>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Realistic Limits & Expansion */}
      {activeGuideTab === 'limitations' && (
        <div className="border border-neutral-800 bg-neutral-900/30 rounded p-6 space-y-6">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="text-base font-bold text-neutral-100">
                Realistic Architecture Boundaries &amp; Expansion Roadmap
              </h3>
              <p className="text-xs text-neutral-400 mt-1">
                An honest overview of what is fully built here vs. where game content expands as your server grows.
              </p>
            </div>
            <BookOpen className="w-5 h-5 text-amber-400 shrink-0" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-neutral-950 border border-neutral-800 rounded space-y-2">
              <span className="font-semibold text-emerald-400">100% Fully Built in This Starter:</span>
              <ul className="space-y-1.5 text-neutral-300 list-disc list-inside">
                <li>Complete Revision 718 login handshake protocol (Opcodes 14, 16, 18).</li>
                <li>Netty event-driven server with 600ms tick cycle scheduling.</li>
                <li>OpenRS2 automated cache query, SHA-256 verification, and downloading.</li>
                <li>128-bit XTEA region key loading &amp; decryption math.</li>
                <li>Android client OpenGL ES 2.0/3.0 visual pipeline with HD lighting and fog.</li>
                <li>Non-blocking background AutoCacheDownloader with UI progress callbacks.</li>
                <li>GitHub Actions CI/CD automated cloud APK builder.</li>
              </ul>
            </div>

            <div className="p-4 bg-neutral-950 border border-neutral-800 rounded space-y-2">
              <span className="font-semibold text-amber-400">Where Content Expands as You Develop:</span>
              <ul className="space-y-1.5 text-neutral-300 list-disc list-inside">
                <li>
                  <strong>Combat &amp; Skill Formulas:</strong> Adding specific pre-EoC formulas (e.g. Melee/Ranged/Magic max hits, Woodcutting timers) connects into the <code className="text-neutral-200">GameEngine.java</code> tick loop.
                </li>
                <li>
                  <strong>Custom Dialogue &amp; Quests:</strong> Stored in server-side script tables or JSON definition hooks.
                </li>
                <li>
                  <strong>CS2 Client Scripts:</strong> Handled by unpacking Index 12 from the 718 cache.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
