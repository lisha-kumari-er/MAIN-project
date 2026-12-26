import React, { useState } from 'react';
import {
  FileCheck2,
  Users,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  HardDrive,
  FileText,
  AlertTriangle,
  Lock,
  ExternalLink,
  ChevronRight,
  Info,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useWeb3, DEMO_PERSONAS } from '../../context/Web3Context';

export const SignerPortalPage: React.FC = () => {
  const {
    releaseRequests,
    approveRelease,
    rejectRelease,
    setSelectedIpfsDoc,
    ipfsDocuments,
    setActivePage,
    setSelectedTxHash,
  } = useApp();

  const { account, currentPersona, switchPersona } = useWeb3();

  const [rejectReason, setRejectReason] = useState('');
  const [rejectingId, setRejectingId] = useState<number | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  // Signer personas for easy 1-click test of multi-signature consensus
  const signerPersonas = DEMO_PERSONAS.filter(p => p.role === 'ngo_signer');

  const pendingRequests = releaseRequests.filter(r => r.status === 'pending');
  const pastRequests = releaseRequests.filter(r => r.status !== 'pending');

  const handleApprove = async (requestId: number) => {
    setIsProcessing(true);
    await approveRelease(requestId);
    setIsProcessing(false);
  };

  const handleReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingId) return;

    setIsProcessing(true);
    await rejectRelease(rejectingId, rejectReason || 'Insufficient documentation provided');
    setIsProcessing(false);
    setRejectingId(null);
    setRejectReason('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-amber-400 font-semibold">
            Governance & Consensus Layer
          </span>
          <h1 className="text-3xl font-bold text-slate-100 mt-1">
            Multi-Signature Trustee Signer Portal (2-of-3 Quorum)
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Smart contract releases funds <strong>only</strong> when independent trustees audit the IPFS evidence and cryptographically sign off on-chain.
          </p>
        </div>

        {/* Quick Signer Switcher Banner (Crucial for College Presentation) */}
        <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/30 text-xs">
          <span className="text-[10px] uppercase font-mono text-amber-400 font-semibold block mb-1">
            Test Multi-Sig (Switch Signer):
          </span>
          <div className="flex flex-wrap gap-1.5">
            {signerPersonas.map((s, idx) => {
              const isActive = currentPersona.address.toLowerCase() === s.address.toLowerCase();
              return (
                <button
                  key={s.address}
                  onClick={() => switchPersona(s.address)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-mono transition border ${
                    isActive
                      ? 'bg-amber-500/20 border-amber-500/50 text-amber-300 font-bold'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Signer #{idx + 1}: {s.name.split(' ')[0]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Active Trustee Status Card */}
      <div className="p-5 rounded-2xl bg-slate-900/90 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs font-mono">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <span className="text-slate-400 block text-[10px]">Logged In Trustee Signer</span>
            <div className="text-slate-100 font-bold text-sm">{currentPersona.name}</div>
            <div className="text-slate-500 text-[11px] truncate max-w-sm">{currentPersona.address}</div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-right">
            <span className="text-slate-500 block text-[10px]">Pending Quorum Tasks</span>
            <span className="text-amber-400 font-bold text-base">{pendingRequests.length} Requests</span>
          </div>
          <div className="p-2.5 rounded-xl bg-slate-950/70 border border-slate-800 text-right">
            <span className="text-slate-500 block text-[10px]">Escrow Rule</span>
            <span className="text-emerald-400 font-bold text-base">2/3 Threshold</span>
          </div>
        </div>
      </div>

      {/* Pending Release Requests Requiring Action */}
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <span>Pending Release Requests Awaiting Multi-Signature Quorum</span>
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 font-semibold">
            {pendingRequests.length}
          </span>
        </h2>

        {pendingRequests.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-900/40 border border-slate-800 text-center text-xs text-slate-400">
            <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto mb-2" />
            <p className="font-semibold text-slate-300">All milestone release requests have achieved consensus!</p>
            <p className="text-[11px] mt-1">To test multi-sig, go to the NGO Dashboard and submit evidence or request a release for an active milestone.</p>
          </div>
        ) : (
          pendingRequests.map(req => {
            const hasSigned = req.approvals.some(
              a => a.signerWallet.toLowerCase() === (account || currentPersona.address).toLowerCase()
            );

            return (
              <div
                key={req.id}
                className="p-6 rounded-2xl bg-slate-900/90 border border-amber-500/30 space-y-5 shadow-xl"
              >
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-800">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono">
                      <span className="px-2 py-0.5 rounded bg-amber-950/60 text-amber-400 border border-amber-500/30 uppercase font-semibold">
                        Release Request #{req.id}
                      </span>
                      <span className="text-slate-400">Requested on {new Date(req.requestedAt || req.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-100 mt-1">{req.campaignTitle}</h3>
                    <p className="text-xs text-emerald-400 mt-0.5 font-medium">Milestone: {req.milestoneTitle}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 font-mono text-right min-w-[180px]">
                    <span className="text-[10px] text-slate-500 block uppercase">Requested Tranche</span>
                    <span className="text-xl font-bold text-emerald-400">{req.amount} MATIC</span>
                  </div>
                </div>

                {/* Quorum Progress Bar */}
                <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <div className="flex justify-between text-xs font-mono">
                    <span className="text-slate-300 font-semibold">Multi-Signature Consensus Progress:</span>
                    <span className="text-amber-400 font-bold">
                      {req.currentApprovals} of {req.requiredApprovals} Signatures Gathered
                    </span>
                  </div>

                  <div className="w-full h-3 rounded-full bg-slate-900 border border-slate-800 overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all duration-500"
                      style={{
                        width: `${Math.min(100, (req.currentApprovals / req.requiredApprovals) * 100)}%`,
                      }}
                    />
                  </div>

                  {/* Existing Signers List */}
                  <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono">
                    <span className="text-slate-500">Signatures Collected:</span>
                    {req.approvals.length === 0 ? (
                      <span className="text-slate-400 italic">None yet</span>
                    ) : (
                      req.approvals.map(a => (
                        <span
                          key={a.signerWallet}
                          className="px-2 py-0.5 rounded bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3 h-3" />
                          {a.signerName} ({a.signerWallet.slice(0, 6)}...)
                        </span>
                      ))
                    )}
                  </div>
                </div>

                {/* IPFS Proof Inspection */}
                <div className="p-4 rounded-xl bg-cyan-950/15 border border-cyan-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="space-y-0.5">
                    <span className="text-cyan-400 font-semibold flex items-center gap-1.5">
                      <HardDrive className="w-3.5 h-3.5" />
                      IPFS Verified Work Evidence Attached
                    </span>
                    <p className="text-slate-400 text-[11px]">
                      CID: <code className="text-cyan-300 font-mono">{req.evidenceCID || 'bafybeihdwdcefg...'}</code>
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      const doc = ipfsDocuments.find(d => d.cid === req.evidenceCID) || {
                        cid: req.evidenceCID || 'bafybeihdwdcefghij4klmn5opqrst6uvwx7yz1234567890abcdef',
                        fileName: 'Milestone Tax Invoices & Inspection Photos.pdf',
                        fileType: 'application/pdf',
                        category: 'invoice' as const,
                        sizeBytes: 2450000,
                        uploadedBy: 'Asha Clean Water',
                        sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
                        timestamp: req.requestedAt || req.createdAt,
                        description: 'Verified tax invoice along with borehole drilling water discharge logs.',
                      };
                      setSelectedIpfsDoc(doc);
                    }}
                    className="px-3.5 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-semibold flex items-center gap-1.5 transition shadow self-start sm:self-auto"
                  >
                    <FileText className="w-4 h-4" />
                    <span>Inspect Invoices & Photos (IPFS)</span>
                  </button>
                </div>

                {/* Trustee Signing Actions */}
                <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-800">
                  <div className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Info className="w-3.5 h-3.5 text-amber-400" />
                    Signing emits an on-chain <code className="text-slate-300 font-mono">ReleaseApproved</code> event.
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setRejectingId(req.id)}
                      disabled={isProcessing}
                      className="px-4 py-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/40 border border-rose-500/30 text-rose-300 text-xs font-semibold transition flex items-center gap-1"
                    >
                      <XCircle className="w-3.5 h-3.5" />
                      <span>Reject Request</span>
                    </button>

                    {hasSigned ? (
                      <div className="px-4 py-2 rounded-xl bg-slate-800 text-slate-400 text-xs font-mono font-semibold flex items-center gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Signed by Current Account</span>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleApprove(req.id)}
                        disabled={isProcessing}
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold transition shadow-lg flex items-center gap-2"
                      >
                        <ShieldCheck className="w-4 h-4" />
                        <span>Cryptographically Sign & Approve</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Historical Disbursed Requests Archive */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-bold text-slate-100 text-sm">
            Executed Consensus Archive ({pastRequests.length})
          </h3>
          <span className="text-xs text-slate-400 font-mono">Status: Disbursed / Rejected</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px] bg-slate-950/40">
                <th className="py-3 px-4">Req ID</th>
                <th className="py-3 px-4">Campaign & Milestone</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Signatures</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Disbursement Tx</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {pastRequests.map(r => {
                const tx = r.disbursementTxHash || r.executionTxHash;
                return (
                  <tr key={r.id} className="hover:bg-slate-850/50 transition">
                    <td className="py-3 px-4 text-slate-400">#{r.id}</td>
                    <td className="py-3 px-4 text-slate-200">
                      <div className="font-semibold text-slate-100">{r.campaignTitle}</div>
                      <div className="text-[11px] text-slate-400">{r.milestoneTitle}</div>
                    </td>
                    <td className="py-3 px-4 font-bold text-emerald-400">{r.amount} MATIC</td>
                    <td className="py-3 px-4 text-slate-300">
                      {r.currentApprovals} / {r.requiredApprovals} Quorum
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-semibold">
                        {r.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-right">
                      {tx && (
                        <button
                          onClick={() => {
                            setSelectedTxHash(tx);
                            setActivePage('explorer');
                          }}
                          className="text-emerald-400 hover:text-emerald-300 underline inline-flex items-center gap-1"
                        >
                          <span>{tx.slice(0, 10)}...</span>
                          <ExternalLink className="w-3 h-3" />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Reject Modal */}
      {rejectingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl text-xs">
            <h3 className="font-bold text-rose-400 text-base flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Reject Release Request #{rejectingId}
            </h3>
            <p className="text-slate-300">
              Please state why the milestone evidence failed audit standards. This reason will be logged on the permanent ledger.
            </p>

            <form onSubmit={handleReject} className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Rejection Audit Reason</label>
                <textarea
                  rows={3}
                  required
                  value={rejectReason}
                  onChange={e => setRejectReason(e.target.value)}
                  placeholder="e.g. Vendor invoice missing GST tax number or photo lacks GPS timestamp."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setRejectingId(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing}
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold"
                >
                  Confirm Rejection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
