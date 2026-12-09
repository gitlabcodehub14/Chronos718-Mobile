/**
 * Chronos 718: Modular Android Mobile RSPS Engine & Developer Studio
 * Revision 718 (Pre-EoC / Late 2012 RS3 Era)
 */

import React, { useState } from 'react';
import JSZip from 'jszip';
import { Header } from './components/Header';
import { ProjectExplorer } from './components/ProjectExplorer';
import { OpenRS2Explorer } from './components/OpenRS2Explorer';
import { AutoDownloaderSim } from './components/AutoDownloaderSim';
import { ProtocolVisualizer } from './components/ProtocolVisualizer';
import { RebrandingWizard } from './components/RebrandingWizard';
import { MobileSetupGuide } from './components/MobileSetupGuide';
import { PROJECT_FILES } from './data/projectFiles';
import { Download, CheckCircle, Smartphone, Terminal, Shield } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('files');
  const [isExporting, setIsExporting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleExportZip = async () => {
    setIsExporting(true);
    try {
      const zip = new JSZip();

      // Add all project files into their exact directory structures
      PROJECT_FILES.forEach((file) => {
        zip.file(file.path, file.content);
      });

      // Add root README and guides into ZIP root
      zip.file(
        'README.md',
        `# Chronos 718 Mobile RSPS Starter Kit\n\nRevision 718 Pre-EoC client and server codebase.\nCompatible with Acode, Android Builder, and GitHub Actions CI/CD.\n`
      );

      const content = await zip.generateAsync({
        type: 'blob',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });

      const url = URL.createObjectURL(content);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'chronos718-mobile-starter.zip';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      showToast('Chronos 718 Starter ZIP exported successfully! Ready for Acode or GitHub.');
    } catch (err: any) {
      showToast(`Export error: ${err.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans">
      {/* Top Bar Contract Navigation */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onExportZip={handleExportZip}
        isExporting={isExporting}
      />

      {/* Main Workspace Viewport */}
      <main className="flex-1 overflow-x-hidden">
        {activeTab === 'files' && (
          <ProjectExplorer onExportZip={handleExportZip} isExporting={isExporting} />
        )}
        {activeTab === 'openrs2' && <OpenRS2Explorer />}
        {activeTab === 'downloader' && <AutoDownloaderSim />}
        {activeTab === 'protocol' && <ProtocolVisualizer />}
        {activeTab === 'rebrand' && <RebrandingWizard />}
        {activeTab === 'setup' && <MobileSetupGuide />}
      </main>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-neutral-900 border border-neutral-700 rounded shadow-xl text-xs text-neutral-200">
          <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
