import React, { useState } from 'react';
import { ProjectFile } from '../types';
import { PROJECT_FILES } from '../data/projectFiles';
import { Search, Copy, Check, Download, FileCode, Folder, ChevronRight } from 'lucide-react';

interface ProjectExplorerProps {
  onExportZip: () => void;
  isExporting: boolean;
}

export const ProjectExplorer: React.FC<ProjectExplorerProps> = ({ onExportZip, isExporting }) => {
  const [selectedFile, setSelectedFile] = useState<ProjectFile>(PROJECT_FILES[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterModule, setFilterModule] = useState<'all' | 'client' | 'server' | 'cache' | 'ci'>('all');
  const [copied, setCopied] = useState(false);

  const filteredFiles = PROJECT_FILES.filter((file) => {
    const matchesSearch =
      file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      file.path.toLowerCase().includes(searchQuery.toLowerCase()) ||
      file.description.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterModule === 'client') return file.path.startsWith('android-client');
    if (filterModule === 'server') return file.path.startsWith('server');
    if (filterModule === 'cache') return file.path.startsWith('cache-tools');
    if (filterModule === 'ci') return file.path.startsWith('.github') || file.name.endsWith('.md');
    return true;
  });

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadSingleFile = () => {
    const blob = new Blob([selectedFile.content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = selectedFile.name;
    a.click();
    URL.revokeObjectURL(url);
  };

  const lineCount = selectedFile.content.split('\n').length;
  const byteSize = new Blob([selectedFile.content]).size;

  return (
    <div className="h-[calc(100vh-60px)] flex flex-col bg-neutral-950 text-neutral-200">
      {/* Top Filter and Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 px-6 py-3 border-b border-neutral-800 bg-neutral-900/40">
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-neutral-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter starter files..."
              className="pl-8 pr-3 py-1.5 text-xs bg-neutral-900 border border-neutral-800 rounded focus:border-amber-400 focus:outline-none w-56 text-neutral-200"
            />
          </div>

          <div className="flex items-center gap-1 p-0.5 bg-neutral-900 border border-neutral-800 rounded text-xs">
            <button
              onClick={() => setFilterModule('all')}
              className={`px-2.5 py-1 rounded transition-colors ${
                filterModule === 'all' ? 'bg-neutral-800 text-amber-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              All Files
            </button>
            <button
              onClick={() => setFilterModule('client')}
              className={`px-2.5 py-1 rounded transition-colors ${
                filterModule === 'client' ? 'bg-neutral-800 text-amber-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              Android Client
            </button>
            <button
              onClick={() => setFilterModule('server')}
              className={`px-2.5 py-1 rounded transition-colors ${
                filterModule === 'server' ? 'bg-neutral-800 text-amber-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              718 Server
            </button>
            <button
              onClick={() => setFilterModule('cache')}
              className={`px-2.5 py-1 rounded transition-colors ${
                filterModule === 'cache' ? 'bg-neutral-800 text-amber-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              OpenRS2 Tools
            </button>
            <button
              onClick={() => setFilterModule('ci')}
              className={`px-2.5 py-1 rounded transition-colors ${
                filterModule === 'ci' ? 'bg-neutral-800 text-amber-400 font-medium' : 'text-neutral-400 hover:text-neutral-200'
              }`}
            >
              CI & Guides
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs text-neutral-400">
          <span>{filteredFiles.length} file(s) indexed</span>
          <span aria-hidden="true">·</span>
          <span>Acode &amp; Android Builder Ready</span>
        </div>
      </div>

      {/* Main Split Layout: Left File Tree, Right Code Preview */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: File List */}
        <div className="w-80 border-r border-neutral-800 bg-neutral-950 flex flex-col overflow-y-auto">
          <div className="p-3 border-b border-neutral-800 text-xs font-semibold text-neutral-400 tracking-wider">
            PROJECT MODULES &amp; FILES
          </div>
          <div className="divide-y divide-neutral-900">
            {filteredFiles.map((file) => {
              const isSelected = selectedFile.path === file.path;
              return (
                <button
                  key={file.path}
                  onClick={() => setSelectedFile(file)}
                  className={`w-full text-left p-3 transition-colors cursor-pointer flex flex-col gap-1 ${
                    isSelected ? 'bg-neutral-900 border-l-2 border-amber-400' : 'hover:bg-neutral-900/50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 truncate">
                      <FileCode className={`w-3.5 h-3.5 shrink-0 ${isSelected ? 'text-amber-400' : 'text-neutral-500'}`} />
                      <span className={`text-xs font-medium truncate ${isSelected ? 'text-neutral-100' : 'text-neutral-300'}`}>
                        {file.name}
                      </span>
                    </div>
                    {file.badge && (
                      <span className="text-[10px] font-mono text-neutral-500 shrink-0">
                        {file.badge}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px] text-neutral-500 font-mono truncate">
                    <Folder className="w-3 h-3 shrink-0" />
                    <span className="truncate">{file.directory}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right Content Area: Code Viewer */}
        <div className="flex-1 flex flex-col bg-neutral-950 overflow-hidden">
          {/* File Header Details */}
          <div className="flex items-center justify-between px-6 py-3 border-b border-neutral-800 bg-neutral-900/20">
            <div className="flex items-center gap-3">
              <span className="text-xs font-mono text-amber-400 font-medium">{selectedFile.path}</span>
              <span className="text-xs text-neutral-500">·</span>
              <span className="text-xs font-mono text-neutral-400 tabular-nums">{lineCount} lines</span>
              <span className="text-xs text-neutral-500">·</span>
              <span className="text-xs font-mono text-neutral-400 tabular-nums">{(byteSize / 1024).toFixed(1)} KB</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleCopyCode}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-neutral-300 hover:text-white bg-neutral-900 border border-neutral-800 hover:border-neutral-700 rounded transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy Code'}</span>
              </button>
              <button
                onClick={handleDownloadSingleFile}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-neutral-300 hover:text-white bg-neutral-900 border border-neutral-800 hover:border-neutral-700 rounded transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Save File</span>
              </button>
            </div>
          </div>

          {/* Description banner */}
          <div className="px-6 py-2 bg-neutral-900/40 border-b border-neutral-800 text-xs text-neutral-400">
            {selectedFile.description}
          </div>

          {/* Code display with line numbers */}
          <div className="flex-1 overflow-auto p-4 font-mono text-xs leading-relaxed text-neutral-300 bg-neutral-950">
            <pre className="flex">
              <div className="select-none text-neutral-600 pr-4 text-right border-r border-neutral-800/60 shrink-0 font-mono tabular-nums">
                {selectedFile.content.split('\n').map((_, i) => (
                  <div key={i}>{i + 1}</div>
                ))}
              </div>
              <div className="pl-4 flex-1 overflow-x-auto whitespace-pre">
                {selectedFile.content}
              </div>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
