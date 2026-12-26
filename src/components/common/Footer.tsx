import React from 'react';
import { Lock, ShieldCheck, HardDrive, FileText, ExternalLink, Heart, BookOpen } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const Footer: React.FC = () => {
  const { setActivePage } = useApp();

  return (
    <footer className="border-t border-slate-800 bg-slate-950 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 py-12 space-y-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand & Abstract */}
          <div className="space-y-3 md:col-span-2">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <Lock className="w-4 h-4" />
              </div>
              <span className="font-bold text-slate-100 text-base">BlockDonation</span>
            </div>
            <p className="text-slate-400 text-xs leading-relaxed max-w-md">
              Blockchain-Based Donation Transaction Tracking. A collegiate engineering project demonstrating milestone-based escrow smart contracts, 2-of-3 multi-signature trustee consensus, and IPFS decentralized proof verification.
            </p>
            <div className="flex items-center gap-2 pt-1 font-mono text-[11px] text-slate-500">
              <span>Polygon Amoy</span>
              <span>•</span>
              <span>Solidity 0.8.20</span>
              <span>•</span>
              <span>IPFS CIDv1</span>
            </div>
          </div>

          {/* Platform Links */}
          <div className="space-y-2.5">
            <span className="text-[11px] uppercase font-mono tracking-wider font-semibold text-slate-300 block">
              Application Modules
            </span>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button onClick={() => setActivePage('campaigns')} className="hover:text-emerald-400 transition">
                  Browse Campaigns
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('ngos')} className="hover:text-emerald-400 transition">
                  Verified NGOs Directory
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('transparency')} className="hover:text-emerald-400 transition">
                  Public Transparency Portal
                </button>
              </li>
              <li>
                <button onClick={() => setActivePage('explorer')} className="hover:text-emerald-400 transition">
                  On-Chain Ledger Explorer
                </button>
              </li>
            </ul>
          </div>

          {/* Technical Resources */}
          <div className="space-y-2.5">
            <span className="text-[11px] uppercase font-mono tracking-wider font-semibold text-slate-300 block">
              Engineering & Viva
            </span>
            <ul className="space-y-1.5 text-xs">
              <li>
                <button onClick={() => setActivePage('about-project')} className="hover:text-emerald-400 transition flex items-center gap-1">
                  <BookOpen className="w-3 h-3 text-emerald-400" />
                  <span>College Project Report & Viva</span>
                </button>
              </li>
              <li>
                <a
                  href="https://amoy.polygonscan.com/address/0x9480C23351221f7B94B871842880c1F5A1188B67"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-emerald-400 transition flex items-center gap-1"
                >
                  <span>Smart Contract on Amoy</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a
                  href="https://ipfs.tech"
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-emerald-400 transition flex items-center gap-1"
                >
                  <span>InterPlanetary File System</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-6 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-500 font-mono">
          <div>
            BlockDonation • Engineering Capstone Project • Solidity • React • Node.js
          </div>
          <div className="flex items-center gap-1">
            <span>Built with precision for transparent public goods</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
