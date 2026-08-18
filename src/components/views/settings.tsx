'use client';

import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import {
  Wallet,
  Globe,
  Download,
  Upload,
  FileSpreadsheet,
  Trash2,
  ChevronRight,
  ShieldAlert,
  Sparkles,
  Database,
  Smartphone,
  Wifi,
  WifiOff,
  RefreshCw,
  CheckCircle2,
  Layers,
  ArrowUpCircle,
} from 'lucide-react';
import { useToast } from '@/components/toast';
import { usePWA } from '@/components/pwa-provider';

interface SettingsProps {
  budget: number;
  currency: string;
  currencyName: string;
  formatCurrency: (amount: number) => string;
  onOpenBudgetModal: () => void;
  onOpenCurrencyModal: () => void;
  onResetData: () => void;
  onExportJSON: () => void;
  onExportCSV: () => void;
  onImportJSON: (jsonStr: string) => { success: boolean; message: string };
}

export function Settings({
  budget,
  currency,
  currencyName,
  formatCurrency,
  onOpenBudgetModal,
  onOpenCurrencyModal,
  onResetData,
  onExportJSON,
  onExportCSV,
  onImportJSON,
}: SettingsProps) {
  const { showToast } = useToast();
  const {
    isRegistered,
    isOffline,
    canInstall,
    isInstalled,
    updateAvailable,
    swVersion,
    promptInstall,
    applyUpdate,
    clearCacheAndReload,
  } = usePWA();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const res = onImportJSON(content);
        if (res.success) {
          showToast(res.message, 'success');
        } else {
          showToast(res.message, 'error');
        }
      }
    };
    reader.onerror = () => {
      showToast('Failed to read file', 'error');
    };
    reader.readAsText(file);
    // Reset file input value
    e.target.value = '';
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full space-y-4"
    >
      {/* Settings Header */}
      <div className="boundary-card p-5 space-y-1">
        <h2 className="text-lg font-bold text-[var(--text-main)]">Preferences & Data</h2>
        <p className="text-xs text-[var(--text-muted)]">
          Manage currency, financial allocations, backups, and app storage.
        </p>
      </div>

      {/* Financial Preferences Group */}
      <div className="boundary-card p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          <Sparkles className="w-3.5 h-3.5 text-[var(--primary)]" />
          <span>Core Budget & Currency</span>
        </div>

        <div className="space-y-2">
          {/* Update Budget Tile */}
          <div
            onClick={onOpenBudgetModal}
            className="boundary-box p-4 flex items-center justify-between hover:border-[var(--border-accent)] cursor-pointer group transition-all"
          >
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-[var(--primary-dim)] text-[var(--primary)] border border-[var(--border-accent)]">
                <Wallet className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-[var(--text-main)]">Monthly Budget Goal</h4>
                <p className="text-xs text-[var(--text-muted)]">
                  Current Target: <strong className="text-[var(--primary)]">{formatCurrency(budget)}</strong>
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--primary)] group-hover:translate-x-0.5 transition-all" />
          </div>

          {/* Currency Tile */}
          <div
            onClick={onOpenCurrencyModal}
            className="boundary-box p-4 flex items-center justify-between hover:border-[var(--border-accent)] cursor-pointer group transition-all"
          >
            <div className="flex items-center gap-3.5">
              <div className="p-2.5 rounded-xl bg-[var(--info-dim)] text-[var(--info)] border border-[var(--border-strong)]">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-[var(--text-main)]">Display Currency</h4>
                <p className="text-xs text-[var(--text-muted)]">
                  Active: <strong className="text-[var(--text-main)]">{currencyName} ({currency})</strong>
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--info)] group-hover:translate-x-0.5 transition-all" />
          </div>
        </div>
      </div>

      {/* PWA & Service Worker System Section */}
      <div className="boundary-card p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <Layers className="w-3.5 h-3.5 text-[var(--primary)]" />
            <span>PWA & Offline Service Worker</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[11px]">
            {isOffline ? (
              <>
                <WifiOff className="w-3 h-3 text-[var(--warning)]" />
                <span className="text-[var(--warning)] font-medium">Offline Mode</span>
              </>
            ) : (
              <>
                <Wifi className="w-3 h-3 text-[var(--success)]" />
                <span className="text-[var(--success)] font-medium">Online</span>
              </>
            )}
          </div>
        </div>

        {/* Service Worker Status Box */}
        <div className="boundary-box p-4 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-[var(--primary-dim)] text-[var(--primary)] border border-[var(--border-accent)]">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="font-bold text-sm text-[var(--text-main)]">
                    Service Worker Cache
                  </h4>
                  <span className="text-[10px] px-2 py-0.5 rounded-md bg-[var(--primary-dim)] text-[var(--primary)] font-mono">
                    v{swVersion}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] flex items-center gap-1.5 mt-0.5">
                  {isRegistered ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5 text-[var(--success)] shrink-0" />
                      <span>Active & caching for full offline persistence</span>
                    </>
                  ) : (
                    <span>Registering offline engine...</span>
                  )}
                </p>
              </div>
            </div>

            {isInstalled && (
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--success-dim)] text-[var(--success)] text-xs font-semibold border border-[var(--border-strong)]">
                <CheckCircle2 className="w-3.5 h-3.5" /> Installed App
              </span>
            )}
          </div>

          {/* Update Available Banner */}
          {updateAvailable && (
            <div className="p-3 rounded-xl bg-[var(--primary-dim)] border border-[var(--border-accent)] flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs text-[var(--text-main)]">
                <ArrowUpCircle className="w-4 h-4 text-[var(--primary)] shrink-0 animate-bounce" />
                <span>A new version of Budget Tracker is ready.</span>
              </div>
              <button
                type="button"
                onClick={applyUpdate}
                className="px-3 py-1.5 text-xs font-bold rounded-lg bg-[var(--primary)] text-white hover:brightness-110 cursor-pointer shadow-sm transition-all"
              >
                Update Now
              </button>
            </div>
          )}

          {/* Action Row */}
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-[var(--border-subtle)]">
            {canInstall && (
              <button
                type="button"
                onClick={promptInstall}
                className="boundary-box px-3.5 py-2 flex items-center gap-2 text-xs font-bold text-[var(--primary)] bg-[var(--primary-dim)] hover:border-[var(--border-accent)] hover:brightness-110 transition-all cursor-pointer"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Install to Desktop / Home Screen</span>
              </button>
            )}

            <button
              type="button"
              onClick={clearCacheAndReload}
              className="boundary-box px-3.5 py-2 flex items-center gap-2 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--text-main)] hover:border-[var(--border-accent)] transition-all cursor-pointer ml-auto"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Clear Cache & Re-sync</span>
            </button>
          </div>
        </div>
      </div>

      {/* Data Backup & Export Group */}
      <div className="boundary-card p-5 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
          <Database className="w-3.5 h-3.5 text-[var(--info)]" />
          <span>Backup & Data Portability</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          {/* Export JSON */}
          <button
            type="button"
            onClick={onExportJSON}
            className="boundary-box p-3.5 flex flex-col items-start gap-2 hover:border-[var(--border-accent)] hover:bg-[var(--bg-elevated)] transition-all cursor-pointer text-left"
          >
            <div className="p-2 rounded-lg bg-[var(--primary-dim)] text-[var(--primary)]">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h5 className="font-bold text-xs text-[var(--text-main)]">Backup JSON</h5>
              <p className="text-[11px] text-[var(--text-muted)]">Save complete state snapshot</p>
            </div>
          </button>

          {/* Export CSV */}
          <button
            type="button"
            onClick={onExportCSV}
            className="boundary-box p-3.5 flex flex-col items-start gap-2 hover:border-[var(--border-accent)] hover:bg-[var(--bg-elevated)] transition-all cursor-pointer text-left"
          >
            <div className="p-2 rounded-lg bg-[var(--success-dim)] text-[var(--success)]">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
            <div>
              <h5 className="font-bold text-xs text-[var(--text-main)]">Export CSV</h5>
              <p className="text-[11px] text-[var(--text-muted)]">Open in Excel or Sheets</p>
            </div>
          </button>

          {/* Import JSON */}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="boundary-box p-3.5 flex flex-col items-start gap-2 hover:border-[var(--border-accent)] hover:bg-[var(--bg-elevated)] transition-all cursor-pointer text-left"
          >
            <div className="p-2 rounded-lg bg-[var(--info-dim)] text-[var(--info)]">
              <Upload className="w-4 h-4" />
            </div>
            <div>
              <h5 className="font-bold text-xs text-[var(--text-main)]">Import Backup</h5>
              <p className="text-[11px] text-[var(--text-muted)]">Restore from JSON file</p>
            </div>
          </button>
        </div>

        {/* Hidden File Input for JSON restore */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          onChange={handleFileUpload}
          className="hidden"
        />
      </div>

      {/* Danger Zone */}
      <div className="boundary-card p-5 space-y-3 border-[var(--border-danger)]">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[var(--danger)]">
          <ShieldAlert className="w-3.5 h-3.5 text-[var(--danger)]" />
          <span>Danger Zone</span>
        </div>

        <div
          onClick={onResetData}
          className="boundary-box p-4 flex items-center justify-between border-[var(--border-danger)] bg-[var(--danger-dim)] hover:brightness-110 cursor-pointer group transition-all"
        >
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 rounded-xl bg-[var(--danger)] text-white shadow-sm">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-[var(--danger)]">Purge All Local Records</h4>
              <p className="text-xs text-[var(--text-muted)]">
                Permanently erase budget and logged transactions on this browser.
              </p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[var(--danger)] group-hover:translate-x-0.5 transition-all" />
        </div>
      </div>
    </motion.div>
  );
}

