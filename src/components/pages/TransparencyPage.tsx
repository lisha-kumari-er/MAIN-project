import React from 'react';
import {
  ShieldCheck,
  Lock,
  Coins,
  TrendingUp,
  HardDrive,
  FileCheck2,
  ExternalLink,
  CheckCircle2,
  PieChart as PieIcon,
  Layers,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const TransparencyPage: React.FC = () => {
  const { stats, campaigns, releaseRequests, ipfsDocuments, blockchainTransactions, setActivePage, setSelectedTxHash, setSelectedIpfsDoc } = useApp();

  const approvedReleases = releaseRequests.filter(r => r.status === 'approved');

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-10">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6">
        <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
          Decentralized Public Ledger
        </span>
        <h1 className="text-3xl font-bold text-slate-100 mt-1">
          Real-Time Transparency & Audit Portal
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-3xl leading-relaxed">
          In traditional philanthropy, donors cannot inspect real bank transfers or audit claims in real-time. This portal surfaces cryptographic proofs directly from the Polygon smart contracts, IPFS pins, and multi-signature consensus records.
        </p>
      </div>

      {/* Top 4 Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 font-mono">
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>Cumulative Donated</span>
            <Coins className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">
            {stats.totalDonated.toFixed(2)} MATIC
          </div>
          <div className="text-[11px] text-emerald-400 mt-1">100% On-Chain Indexed</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>Locked Escrow Balance</span>
            <Lock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-cyan-400">
            {stats.totalInEscrow.toFixed(2)} MATIC
          </div>
          <div className="text-[11px] text-slate-400 mt-1">Cannot be withdrawn early</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>Disbursed to Date</span>
            <TrendingUp className="w-4 h-4 text-teal-400" />
          </div>
          <div className="text-2xl font-bold text-teal-300">
            {stats.totalReleased.toFixed(2)} MATIC
          </div>
          <div className="text-[11px] text-teal-400 mt-1">Approved by 2/3 trustees</div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>IPFS Audit Proofs</span>
            <HardDrive className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">
            {ipfsDocuments.length} Documents
          </div>
          <div className="text-[11px] text-purple-400 mt-1">Tamper-proof CIDs</div>
        </div>
      </div>

      {/* Escrow Distribution Visualizer */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
              Fund Distribution State
            </span>
            <h3 className="text-lg font-bold text-slate-100 mt-0.5">
              Current Capital Allocation Status
            </h3>
          </div>
          <div className="text-xs font-mono text-slate-400">
            Smart Contract: 0x9480...8B67
          </div>
        </div>

        {/* Visual Bar Allocation */}
        {(() => {
          const total = stats.totalDonated || 1;
          const escrowPct = Math.round((stats.totalInEscrow / total) * 100);
          const releasedPct = Math.round((stats.totalReleased / total) * 100);

          return (
            <div className="space-y-4">
              <div className="w-full h-8 rounded-xl bg-slate-950 overflow-hidden flex border border-slate-800 p-1 gap-1">
                <div
                  style={{ width: `${escrowPct}%` }}
                  className="h-full bg-cyan-500 rounded-lg flex items-center justify-center text-[11px] font-mono font-bold text-slate-950 transition-all"
                  title={`Locked in Escrow: ${stats.totalInEscrow} MATIC (${escrowPct}%)`}
                >
                  {escrowPct > 15 ? `${escrowPct}% Locked` : ''}
                </div>
                <div
                  style={{ width: `${releasedPct}%` }}
                  className="h-full bg-emerald-500 rounded-lg flex items-center justify-center text-[11px] font-mono font-bold text-slate-950 transition-all"
                  title={`Released to NGOs: ${stats.totalReleased} MATIC (${releasedPct}%)`}
                >
                  {releasedPct > 15 ? `${releasedPct}% Released` : ''}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-cyan-500"></div>
                  <span className="text-slate-300">
                    Smart Contract Escrow Lock: <strong>{stats.totalInEscrow.toFixed(2)} MATIC</strong> ({escrowPct}%)
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded bg-emerald-500"></div>
                  <span className="text-slate-300">
                    Disbursed Milestone Work: <strong>{stats.totalReleased.toFixed(2)} MATIC</strong> ({releasedPct}%)
                  </span>
                </div>
              </div>
            </div>
          );
        })()}
      </div>

      {/* Complete Milestone Release Log */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-emerald-400" />
            <span>Milestone Disbursement Consensus Log</span>
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            {releaseRequests.length} Multi-Sig Tranches
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                <th className="py-2.5 px-3">Req ID</th>
                <th className="py-2.5 px-3">Campaign & Milestone</th>
                <th className="py-2.5 px-3">Amount</th>
                <th className="py-2.5 px-3">Signatures</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3">IPFS Proof</th>
                <th className="py-2.5 px-3 text-right">Disbursement Tx</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {releaseRequests.map(req => {
                const isApproved = req.status === 'approved';
                const isPending = req.status === 'pending';

                return (
                  <tr key={req.id} className="hover:bg-slate-850/50 transition">
                    <td className="py-3 px-3 text-slate-400">#{req.id}</td>
                    <td className="py-3 px-3 text-slate-200">
                      <div className="font-semibold text-slate-100">{req.campaignTitle}</div>
                      <div className="text-[11px] text-slate-400">{req.milestoneTitle}</div>
                    </td>
                    <td className="py-3 px-3 font-bold text-emerald-400">
                      {req.amount} MATIC
                    </td>
                    <td className="py-3 px-3">
                      <div className="flex items-center gap-1 text-slate-300 font-semibold">
                        <span>{req.currentApprovals}</span>
                        <span className="text-slate-500">/</span>
                        <span>{req.requiredApprovals} required</span>
                      </div>
                      <div className="text-[10px] text-slate-500 mt-0.5">
                        {req.approvals.map(a => a.signerName.split(' ')[0]).join(', ') || 'Awaiting signers'}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          isApproved
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : isPending
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                        }`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      {req.evidenceCID ? (
                        <button
                          onClick={() => {
                            const doc = ipfsDocuments.find(d => d.cid === req.evidenceCID) || {
                              cid: req.evidenceCID!,
                              fileName: 'Disbursement Evidence.pdf',
                              fileType: 'application/pdf',
                              category: 'invoice' as const,
                              sizeBytes: 1950000,
                              uploadedBy: 'Trustee Board',
                              sha256Hash: 'a7b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852c222',
                              timestamp: req.requestedAt || req.createdAt,
                              description: 'Milestone completion invoice and photographic evidence',
                            };
                            setSelectedIpfsDoc(doc);
                          }}
                          className="text-cyan-400 hover:text-cyan-300 underline flex items-center gap-1"
                        >
                          <HardDrive className="w-3 h-3" />
                          <span>{req.evidenceCID.slice(0, 8)}...</span>
                        </button>
                      ) : (
                        <span className="text-slate-600">None</span>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right">
                      {(req.disbursementTxHash || req.executionTxHash) ? (
                        <button
                          onClick={() => {
                            setSelectedTxHash(req.disbursementTxHash || req.executionTxHash!);
                            setActivePage('explorer');
                          }}
                          className="text-emerald-400 hover:text-emerald-300 underline inline-flex items-center gap-1"
                        >
                          <span>{(req.disbursementTxHash || req.executionTxHash!).slice(0, 10)}...</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      ) : (
                        <span className="text-slate-500 text-[11px]">Pending Quorum</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
