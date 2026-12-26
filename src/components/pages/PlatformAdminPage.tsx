import React, { useState } from 'react';
import {
  ShieldCheck,
  Building2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  RotateCcw,
  HardDrive,
  FileText,
  Lock,
  Coins,
  Cpu,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const PlatformAdminPage: React.FC = () => {
  const { ngos, campaigns, stats, verifyNGO, resetDemoState, setSelectedIpfsDoc } = useApp();

  const [notes, setNotes] = useState<Record<number, string>>({});

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-purple-400 font-semibold">
            Platform Governance Engine
          </span>
          <h1 className="text-3xl font-bold text-slate-100 mt-1">
            Platform Administrator Console
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Authorize NGO registrations, verify FCRA & 80G documentation, monitor smart contract parameters, and maintain platform integrity.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={resetDemoState}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-amber-400 text-xs font-semibold flex items-center gap-1.5 transition border border-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Demo State (Presentation)</span>
          </button>
        </div>
      </div>

      {/* System Telemetry */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 font-mono text-xs">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <span className="text-slate-500 uppercase block text-[10px]">Smart Contract</span>
          <span className="text-emerald-400 font-bold block mt-0.5">DonationEscrow.sol</span>
          <span className="text-slate-400 text-[10px] truncate block mt-0.5">0x9480...8B67</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <span className="text-slate-500 uppercase block text-[10px]">Network Target</span>
          <span className="text-slate-200 font-bold block mt-0.5">Polygon Amoy (80002)</span>
          <span className="text-slate-400 text-[10px] block mt-0.5">Sepolia Fallback</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <span className="text-slate-500 uppercase block text-[10px]">Total Value Locked</span>
          <span className="text-cyan-400 font-bold block mt-0.5">{stats.totalInEscrow.toFixed(2)} MATIC</span>
          <span className="text-slate-400 text-[10px] block mt-0.5">Protected Escrow</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800">
          <span className="text-slate-500 uppercase block text-[10px]">Platform State</span>
          <span className="text-emerald-400 font-bold block mt-0.5 flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5" /> Node Synced
          </span>
          <span className="text-slate-400 text-[10px] block mt-0.5">Zero Failures</span>
        </div>
      </div>

      {/* NGO Verification Registry */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-slate-100 text-sm flex items-center gap-2">
            <Building2 className="w-4 h-4 text-purple-400" />
            <span>NGO Registry & Vetting Status</span>
          </h3>
          <span className="text-xs text-slate-400 font-mono">{ngos.length} Registered NGOs</span>
        </div>

        <div className="p-6 space-y-6">
          {ngos.map(ngo => {
            const isVerified = ngo.verificationStatus === 'verified';
            const isUnderReview = ngo.verificationStatus === 'under_review';

            return (
              <div
                key={ngo.id}
                className="p-5 rounded-xl border border-slate-800 bg-slate-950/70 space-y-4 text-xs"
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <img
                      src={ngo.logoUrl}
                      alt={ngo.name}
                      className="w-12 h-12 rounded-xl object-contain bg-slate-900 border border-slate-800 p-1 flex-shrink-0"
                      referrerPolicy="no-referrer"
                    />
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-bold text-slate-100 text-sm">{ngo.name}</h4>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono font-semibold uppercase ${
                            isVerified
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                              : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                          }`}
                        >
                          {ngo.verificationStatus}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px] mt-1">{ngo.description}</p>
                      <div className="flex flex-wrap items-center gap-3 mt-1.5 font-mono text-[11px] text-slate-400">
                        <span>Reg No: <strong className="text-slate-200">{ngo.registrationNumber}</strong></span>
                        <span>•</span>
                        <span>Treasury: <strong className="text-emerald-300">{ngo.treasuryWallet.slice(0, 10)}...</strong></span>
                        <span>•</span>
                        <span>Quorum: <strong className="text-amber-300">{ngo.requiredApprovals} of {ngo.signers?.length || 3} Trustees</strong></span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-end md:self-start">
                    {!isVerified ? (
                      <button
                        onClick={() => verifyNGO(ngo.id, 'verified', notes[ngo.id] || 'Verified all compliance docs')}
                        className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-semibold flex items-center gap-1 shadow"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve & Verify</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => verifyNGO(ngo.id, 'under_review', notes[ngo.id] || 'Periodic compliance audit')}
                        className="px-3.5 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold flex items-center gap-1 shadow"
                      >
                        <AlertCircle className="w-3.5 h-3.5" />
                        <span>Set Under Review</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Verified Artifacts */}
                <div className="pt-3 border-t border-slate-855 flex flex-wrap items-center gap-2">
                  <span className="text-slate-500 font-mono text-[11px]">Audit Attachments:</span>
                  {(ngo.verificationDocuments || [
                    { name: 'NGO Registration Certificate.pdf', cid: 'QmZtmD2qt8fJpq3CLDHtaGAsjP45mb4fZ1PMAfZ58GhNx3', verifiedAt: '2026-06-15' },
                    { name: '80G Tax Exemption Order.pdf', cid: 'QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco', verifiedAt: '2026-06-20' },
                  ]).map(doc => (
                    <button
                      key={doc.cid}
                      onClick={() => {
                        setSelectedIpfsDoc({
                          cid: doc.cid,
                          fileName: doc.name,
                          fileType: 'application/pdf',
                          category: 'certificate',
                          sizeBytes: 1650000,
                          uploadedBy: ngo.name,
                          sha256Hash: '4a6b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852c99',
                          timestamp: doc.verifiedAt,
                          description: `Legal compliance file for ${ngo.name}`,
                        });
                      }}
                      className="px-2 py-0.5 rounded bg-slate-900 hover:bg-slate-800 border border-slate-800 text-cyan-300 font-mono text-[10px] flex items-center gap-1"
                    >
                      <HardDrive className="w-3 h-3" />
                      <span>{doc.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
