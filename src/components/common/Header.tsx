import React, { useState } from 'react';
import {
  ShieldCheck,
  Wallet,
  Bell,
  CheckCircle2,
  ChevronDown,
  RotateCcw,
  ExternalLink,
  Lock,
  Layers,
  FileCheck2,
  Users,
  Search,
  BookOpen,
} from 'lucide-react';
import { useWeb3, DEMO_PERSONAS } from '../../context/Web3Context';
import { useApp } from '../../context/AppContext';

export const Header: React.FC = () => {
  const {
    account,
    currentPersona,
    isMetaMaskConnected,
    isDemoMode,
    networkName,
    connectMetaMask,
    disconnectWallet,
    switchPersona,
    toggleDemoMode,
  } = useWeb3();

  const {
    activePage,
    setActivePage,
    activeRole,
    setActiveRole,
    notifications,
    resetDemoState,
  } = useApp();

  const [showPersonaMenu, setShowPersonaMenu] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-slate-950/90 backdrop-blur-md">
      {/* Testnet & Academic Notice Bar */}
      <div className="bg-gradient-to-r from-emerald-950/80 via-slate-900 to-emerald-950/80 border-b border-emerald-500/20 px-4 py-1 text-xs text-slate-300">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span className="font-semibold text-emerald-400 tracking-wide uppercase">
              {isDemoMode ? 'Interactive Demo Mode (College Viva)' : 'Live Testnet Mode'}
            </span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-300">Network: <strong className="text-slate-100">{networkName}</strong></span>
            <span className="text-slate-500">•</span>
            <span className="text-slate-400">Escrow Contract: <code className="text-emerald-300 font-mono text-[11px]">0x9480...8B67</code></span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={toggleDemoMode}
              className="px-2 py-0.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition text-[11px] font-medium border border-slate-700"
            >
              Switch to {isDemoMode ? 'Live MetaMask' : 'Demo Test Wallets'}
            </button>
            <button
              onClick={resetDemoState}
              title="Reset state for college presentation demonstration"
              className="flex items-center gap-1 text-slate-400 hover:text-amber-400 transition text-[11px]"
            >
              <RotateCcw className="w-3 h-3" />
              Reset Demo
            </button>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <button
            onClick={() => setActivePage('landing')}
            className="flex items-center gap-2.5 group text-left"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-700 flex items-center justify-center text-white shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform">
              <Lock className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-bold text-slate-100 text-base tracking-tight leading-none group-hover:text-emerald-400 transition">
                BlockDonation
              </div>
              <div className="text-[10px] text-slate-400 font-mono tracking-wider uppercase mt-0.5">
                Escrow • Multi-Sig • IPFS
              </div>
            </div>
          </button>

          {/* Primary Navigation */}
          <nav className="hidden md:flex items-center gap-1">
            <button
              onClick={() => setActivePage('campaigns')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                activePage === 'campaigns' || activePage === 'campaign-detail'
                  ? 'bg-slate-800 text-emerald-400'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              Campaigns
            </button>
            <button
              onClick={() => setActivePage('ngos')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                activePage === 'ngos'
                  ? 'bg-slate-800 text-emerald-400'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              Verified NGOs
            </button>
            <button
              onClick={() => setActivePage('transparency')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                activePage === 'transparency'
                  ? 'bg-slate-800 text-emerald-400'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              Transparency
            </button>
            <button
              onClick={() => setActivePage('explorer')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
                activePage === 'explorer'
                  ? 'bg-slate-800 text-emerald-400'
                  : 'text-slate-300 hover:text-white hover:bg-slate-900'
              }`}
            >
              Ledger Explorer
            </button>
            <button
              onClick={() => setActivePage('about-project')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center gap-1 ${
                activePage === 'about-project'
                  ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-500/30'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" />
              College Architecture
            </button>
          </nav>
        </div>

        {/* Right Side: Role Switcher, Notifications & Wallet */}
        <div className="flex items-center gap-3">
          {/* Quick Dashboard Links based on role */}
          <div className="hidden lg:flex items-center gap-1 bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => {
                setActiveRole('donor');
                setActivePage('donor-dashboard');
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
                activePage === 'donor-dashboard'
                  ? 'bg-emerald-500/20 text-emerald-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Wallet className="w-3.5 h-3.5" />
              Donor
            </button>
            <button
              onClick={() => {
                setActiveRole('ngo_admin');
                setActivePage('ngo-dashboard');
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
                activePage === 'ngo-dashboard'
                  ? 'bg-emerald-500/20 text-emerald-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              NGO Admin
            </button>
            <button
              onClick={() => {
                setActiveRole('ngo_signer');
                setActivePage('signer-portal');
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
                activePage === 'signer-portal'
                  ? 'bg-amber-500/20 text-amber-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <FileCheck2 className="w-3.5 h-3.5" />
              Signer Portal (2/3)
            </button>
            <button
              onClick={() => {
                setActiveRole('platform_admin');
                setActivePage('admin-dashboard');
              }}
              className={`px-2.5 py-1 rounded-lg text-xs font-medium transition flex items-center gap-1.5 ${
                activePage === 'admin-dashboard'
                  ? 'bg-purple-500/20 text-purple-400 font-semibold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </button>
          </div>

          {/* Test Persona Selector (Crucial for Demo/Viva) */}
          <div className="relative">
            <button
              onClick={() => setShowPersonaMenu(!showPersonaMenu)}
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-850 border border-slate-800 text-xs text-slate-200 transition"
              title="Switch demo persona for college viva demonstration"
            >
              <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
              <div className="text-left hidden sm:block">
                <span className="text-[10px] block text-slate-400 leading-none">Persona:</span>
                <span className="font-semibold truncate max-w-[120px] block">{currentPersona.name}</span>
              </div>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {showPersonaMenu && (
              <div className="absolute right-0 mt-2 w-72 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-2 z-50 animate-in fade-in slide-in-from-top-2">
                <div className="px-2 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-slate-800">
                  Select Demo Wallet Persona
                </div>
                <div className="mt-1 space-y-1">
                  {DEMO_PERSONAS.map(persona => {
                    const isSelected = currentPersona.address.toLowerCase() === persona.address.toLowerCase();
                    return (
                      <button
                        key={persona.address}
                        onClick={() => {
                          switchPersona(persona.address);
                          setActiveRole(persona.role);
                          setShowPersonaMenu(false);
                          if (persona.role === 'donor') setActivePage('donor-dashboard');
                          else if (persona.role === 'ngo_admin') setActivePage('ngo-dashboard');
                          else if (persona.role === 'ngo_signer') setActivePage('signer-portal');
                          else if (persona.role === 'platform_admin') setActivePage('admin-dashboard');
                        }}
                        className={`w-full text-left p-2 rounded-lg text-xs transition flex items-start justify-between ${
                          isSelected ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30' : 'hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        <div>
                          <div className="font-semibold flex items-center gap-1.5">
                            {persona.name}
                            {isSelected && <CheckCircle2 className="w-3 h-3 text-emerald-400" />}
                          </div>
                          <div className="text-[11px] text-slate-400">{persona.roleLabel}</div>
                          <div className="font-mono text-[10px] text-slate-500 truncate max-w-[170px]">
                            {persona.address}
                          </div>
                        </div>
                        <span className="text-[11px] font-mono text-emerald-400 bg-slate-950 px-1.5 py-0.5 rounded border border-slate-800">
                          {persona.balance}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => setShowNotifMenu(!showNotifMenu)}
              className="relative p-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-bold flex items-center justify-center animate-bounce">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifMenu && (
              <div className="absolute right-0 mt-2 w-80 rounded-xl bg-slate-900 border border-slate-800 shadow-2xl p-3 z-50">
                <div className="flex items-center justify-between pb-2 border-b border-slate-800 text-xs">
                  <span className="font-bold text-slate-200">On-Chain Event Notifications</span>
                  <span className="text-[11px] text-slate-400">{notifications.length} logged</span>
                </div>
                <div className="mt-2 space-y-2 max-h-72 overflow-y-auto pr-1">
                  {notifications.map(notif => (
                    <div key={notif.id} className="p-2 rounded-lg bg-slate-950/70 border border-slate-800/80 text-xs">
                      <div className="font-semibold text-emerald-400 flex items-center justify-between">
                        <span>{notif.title}</span>
                        <span className="text-[10px] text-slate-500 font-mono">
                          {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                      <p className="text-slate-300 text-[11px] mt-1">{notif.message}</p>
                      {notif.txHash && (
                        <div className="mt-1 font-mono text-[10px] text-slate-500 truncate">
                          Tx: {notif.txHash}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Wallet Connect Button */}
          {isMetaMaskConnected && !isDemoMode ? (
            <div className="flex items-center gap-2">
              <div className="px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-xs font-mono text-emerald-300 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-400"></div>
                {account?.slice(0, 6)}...{account?.slice(-4)}
              </div>
              <button
                onClick={disconnectWallet}
                className="text-xs text-slate-400 hover:text-rose-400"
              >
                Disconnect
              </button>
            </div>
          ) : (
            <button
              onClick={connectMetaMask}
              className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-semibold shadow-md shadow-emerald-900/30 transition active:scale-95"
            >
              <Wallet className="w-3.5 h-3.5" />
              <span>Connect MetaMask</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
