import React, { useState } from 'react';
import { RebrandingSettings } from '../types';
import { Sparkles, Copy, Check, Download, AlertCircle, ShieldAlert } from 'lucide-react';

export const RebrandingWizard: React.FC = () => {
  const [settings, setSettings] = useState<RebrandingSettings>({
    serverName: 'Aether 718',
    applicationId: 'com.aether718.mobile',
    serverHost: '192.168.1.100',
    serverPort: 43594,
    cacheDirName: 'aether718_cache',
    hdMode: true,
    customItemId: 30500,
    customItemName: 'Aether Crystal Blade',
    customModelId: 30500,
    goldValue: 250000,
  });

  const [activeOutputTab, setActiveOutputTab] = useState<'client' | 'server' | 'manifest' | 'itemdef'>('client');
  const [copied, setCopied] = useState(false);

  // Generate customized code blocks
  const generatedClientConfig = `package ${settings.applicationId}

/**
 * Custom Rebranded Configuration for ${settings.serverName}
 */
object ClientConfig {
    const val GAME_NAME = "${settings.serverName}"
    const val CLIENT_VERSION = "1.0.0"

    const val MAJOR_REVISION = 718
    const val SUB_REVISION = 1

    var SERVER_HOST = "${settings.serverHost}"
    var SERVER_PORT = ${settings.serverPort}

    const val CACHE_DOWNLOAD_URL = "https://archive.openrs2.org/caches/runescape/451/disk.zip"
    const val CACHE_DIR_NAME = "${settings.cacheDirName}"

    var HD_MODE_ENABLED = ${settings.hdMode}
    var DYNAMIC_FOG_ENABLED = true
    var TARGET_FPS = 60
}
`;

  const generatedServerConfig = `package org.chronos718.server;

/**
 * Custom Server Configuration for ${settings.serverName}
 */
public final class ServerConfig {
    public static final String SERVER_NAME = "${settings.serverName}";
    public static final String VERSION = "1.0.0";

    public static final int REVISION = 718;
    public static final int SUB_REVISION = 1;

    public static final int PORT = ${settings.serverPort};
    public static final long TICK_RATE_MS = 600L;

    public static final String CACHE_PATH = "./data/cache/";
    public static final String XTEA_KEYS_PATH = "./data/xteas.json";

    private ServerConfig() {}
}
`;

  const generatedManifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="${settings.applicationId}">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:label="${settings.serverName}"
        android:hardwareAccelerated="true"
        android:theme="@android:style/Theme.NoTitleBar.Fullscreen">
        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:screenOrientation="sensorLandscape">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>
    </application>
</manifest>
`;

  const generatedItemDef = `// Revision 718 Binary Item Definition Opcode Specification:
// Injected into Index 19 (Item Definitions)

[Opcode 1]  Inventory Model ID: ${settings.customModelId} (uint16)
[Opcode 2]  Item Name: "${settings.customItemName}" (null-terminated string)
[Opcode 12] Value: ${settings.goldValue.toLocaleString()} Coins (int32)
[Opcode 16] Members Object Flag: true
[Opcode 23] Male Equip Primary Model: ${settings.customModelId} (uint16)
[Opcode 25] Female Equip Primary Model: ${settings.customModelId} (uint16)
[Opcode 0]  End of Definition Marker (0x00)

Byte sequence: 01 ${((settings.customModelId >> 8) & 0xff).toString(16).padStart(2, '0')} ${(settings.customModelId & 0xff).toString(16).padStart(2, '0')} 02 ... 0C 00 03 D0 90 10 17 ... 00
`;

  const activeContent =
    activeOutputTab === 'client'
      ? generatedClientConfig
      : activeOutputTab === 'server'
      ? generatedServerConfig
      : activeOutputTab === 'manifest'
      ? generatedManifest
      : generatedItemDef;

  const handleCopy = () => {
    navigator.clipboard.writeText(activeContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const isModelIdSafe = settings.customModelId >= 30000;

  return (
    <div className="max-w-6xl mx-auto px-6 py-8 space-y-8">
      <div>
        <h2 className="text-xl font-bold text-neutral-100">
          Rebranding &amp; Custom Asset Studio
        </h2>
        <div className="flex items-center gap-2 text-xs text-neutral-400 mt-1">
          <span>Safe ID Partitioning (&ge; 30,000)</span>
          <span aria-hidden="true">·</span>
          <span>Zero Collision With 718 Cache</span>
          <span aria-hidden="true">·</span>
          <span>Live Config Generation</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Left Column: Rebranding & Custom Asset Form */}
        <div className="border border-neutral-800 bg-neutral-900/30 rounded p-6 space-y-5">
          <span className="text-xs font-mono font-semibold text-neutral-300 block">
            PROJECT IDENTIFIERS &amp; NETWORKING
          </span>

          <div className="space-y-4">
            <div>
              <label className="text-[11px] font-mono text-neutral-400 block mb-1">GAME / SERVER NAME</label>
              <input
                type="text"
                value={settings.serverName}
                onChange={(e) => setSettings({ ...settings, serverName: e.target.value })}
                className="w-full px-3 py-1.5 text-xs bg-neutral-950 border border-neutral-800 rounded focus:border-amber-400 focus:outline-none text-neutral-200"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1">ANDROID PACKAGE (APPLICATION ID)</label>
                <input
                  type="text"
                  value={settings.applicationId}
                  onChange={(e) => setSettings({ ...settings, applicationId: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs font-mono bg-neutral-950 border border-neutral-800 rounded focus:border-amber-400 focus:outline-none text-neutral-200"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1">CACHE DIRECTORY NAME</label>
                <input
                  type="text"
                  value={settings.cacheDirName}
                  onChange={(e) => setSettings({ ...settings, cacheDirName: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs font-mono bg-neutral-950 border border-neutral-800 rounded focus:border-amber-400 focus:outline-none text-neutral-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1">SERVER HOST IP / DOMAIN</label>
                <input
                  type="text"
                  value={settings.serverHost}
                  onChange={(e) => setSettings({ ...settings, serverHost: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs font-mono bg-neutral-950 border border-neutral-800 rounded focus:border-amber-400 focus:outline-none text-neutral-200"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1">SERVER PORT</label>
                <input
                  type="number"
                  value={settings.serverPort}
                  onChange={(e) => setSettings({ ...settings, serverPort: parseInt(e.target.value) || 43594 })}
                  className="w-full px-3 py-1.5 text-xs font-mono bg-neutral-950 border border-neutral-800 rounded focus:border-amber-400 focus:outline-none text-neutral-200"
                />
              </div>
            </div>
          </div>

          {/* Custom Asset Section */}
          <div className="pt-4 border-t border-neutral-800 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono font-semibold text-neutral-300">CUSTOM ASSET INJECTION (INDEX 19)</span>
              {!isModelIdSafe && (
                <span className="flex items-center gap-1 text-[11px] text-rose-400 font-mono">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>Collision Warning (&lt; 30,000)</span>
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1">CUSTOM ITEM ID</label>
                <input
                  type="number"
                  value={settings.customItemId}
                  onChange={(e) => setSettings({ ...settings, customItemId: parseInt(e.target.value) || 30000 })}
                  className="w-full px-3 py-1.5 text-xs font-mono bg-neutral-950 border border-neutral-800 rounded focus:border-amber-400 focus:outline-none text-neutral-200"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1">CUSTOM 3D MODEL ID (INDEX 7)</label>
                <input
                  type="number"
                  value={settings.customModelId}
                  onChange={(e) => setSettings({ ...settings, customModelId: parseInt(e.target.value) || 30000 })}
                  className="w-full px-3 py-1.5 text-xs font-mono bg-neutral-950 border border-neutral-800 rounded focus:border-amber-400 focus:outline-none text-neutral-200"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1">CUSTOM ITEM NAME</label>
                <input
                  type="text"
                  value={settings.customItemName}
                  onChange={(e) => setSettings({ ...settings, customItemName: e.target.value })}
                  className="w-full px-3 py-1.5 text-xs bg-neutral-950 border border-neutral-800 rounded focus:border-amber-400 focus:outline-none text-neutral-200"
                />
              </div>

              <div>
                <label className="text-[11px] font-mono text-neutral-400 block mb-1">GOLD COIN VALUE</label>
                <input
                  type="number"
                  value={settings.goldValue}
                  onChange={(e) => setSettings({ ...settings, goldValue: parseInt(e.target.value) || 0 })}
                  className="w-full px-3 py-1.5 text-xs font-mono bg-neutral-950 border border-neutral-800 rounded focus:border-amber-400 focus:outline-none text-neutral-200"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Customized Code Generation Preview */}
        <div className="border border-neutral-800 bg-neutral-900/30 rounded p-6 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1 p-0.5 bg-neutral-900 border border-neutral-800 rounded text-xs">
              <button
                onClick={() => setActiveOutputTab('client')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeOutputTab === 'client' ? 'bg-neutral-800 text-amber-400 font-medium' : 'text-neutral-400'
                }`}
              >
                ClientConfig.kt
              </button>
              <button
                onClick={() => setActiveOutputTab('server')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeOutputTab === 'server' ? 'bg-neutral-800 text-amber-400 font-medium' : 'text-neutral-400'
                }`}
              >
                ServerConfig.java
              </button>
              <button
                onClick={() => setActiveOutputTab('manifest')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeOutputTab === 'manifest' ? 'bg-neutral-800 text-amber-400 font-medium' : 'text-neutral-400'
                }`}
              >
                AndroidManifest.xml
              </button>
              <button
                onClick={() => setActiveOutputTab('itemdef')}
                className={`px-2.5 py-1 rounded transition-colors ${
                  activeOutputTab === 'itemdef' ? 'bg-neutral-800 text-amber-400 font-medium' : 'text-neutral-400'
                }`}
              >
                ItemDef Spec
              </button>
            </div>

            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-neutral-300 hover:text-white bg-neutral-900 border border-neutral-800 rounded cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>

          <div className="flex-1 bg-neutral-950 border border-neutral-800 rounded p-4 font-mono text-xs text-neutral-300 overflow-auto whitespace-pre leading-relaxed">
            {activeContent}
          </div>
        </div>
      </div>
    </div>
  );
};
