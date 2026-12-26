import React from 'react';
import {
  ArrowLeft,
  Lock,
  Coins,
  ShieldCheck,
  CheckCircle2,
  Clock,
  HardDrive,
  FileText,
  ExternalLink,
  Users,
  AlertCircle,
  Building2,
  Check,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const CampaignDetailPage: React.FC = () => {
  const {
    campaigns,
    selectedCampaignId,
    setActivePage,
    setIsDonationModalOpen,
    setSelectedIpfsDoc,
    ipfsDocuments,
    blockchainTransactions,
    setSelectedTxHash,
  } = useApp();

  const campaign = campaigns.find(c => c.id === selectedCampaignId) || campaigns[0];

  if (!campaign) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-slate-400">
        <p>Campaign not found.</p>
        <button
          onClick={() => setActivePage('campaigns')}
          className="mt-4 px-4 py-2 rounded-xl bg-slate-800 text-slate-200 text-xs font-semibold"
        >
          Back to Campaigns
        </button>
      </div>
    );
  }

  const fundedPercent = Math.min(100, Math.round((campaign.totalDonated / campaign.targetAmount) * 100));

  // Transactions related to this campaign
  const campaignTxs = blockchainTransactions.filter(
    tx => tx.details?.campaignId === campaign.id
  );

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      {/* Top Breadcrumb & Action */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => setActivePage('campaigns')}
          className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Campaigns</span>
        </button>

        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-xs font-mono flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5" />
            Smart Contract Escrow Protected
          </span>
        </div>
      </div>

      {/* Main Campaign Header Hero */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left 2 Cols: Info & Visuals */}
        <div className="lg:col-span-2 space-y-6">
          <div className="relative rounded-2xl overflow-hidden border border-slate-800 h-72 sm:h-96">
            <img
              src={campaign.coverImageUrl}
              alt={campaign.title}
              className="w-full h-full object-cover"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>
            <div className="absolute bottom-4 left-4 right-4">
              <span className="px-2.5 py-1 rounded-full bg-slate-900/90 border border-slate-700 text-emerald-400 text-xs font-mono">
                {campaign.category}
              </span>
              <h1 className="text-2xl sm:text-3xl font-bold text-slate-100 mt-2 leading-tight">
                {campaign.title}
              </h1>
              <div className="flex items-center gap-2 mt-2 text-xs text-slate-300">
                <Building2 className="w-3.5 h-3.5 text-slate-400" />
                <span>Organized by <strong className="text-emerald-400">{campaign.ngoName}</strong></span>
              </div>
            </div>
          </div>

          {/* Description & Impact Details */}
          <div className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-4">
            <h2 className="text-lg font-bold text-slate-100">About the Project</h2>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              {campaign.description}
            </p>

            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80 text-xs space-y-1">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Verified Beneficiaries & Geography
              </span>
              <p className="text-slate-300">{campaign.beneficiaryInfo}</p>
            </div>
          </div>
        </div>

        {/* Right Col: Escrow Financials & Donation Widget */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-5 shadow-xl">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider font-mono">
              On-Chain Escrow Overview
            </h3>

            {/* Total Raised & Goal */}
            <div className="space-y-2">
              <div className="flex justify-between items-baseline font-mono">
                <span className="text-3xl font-extrabold text-emerald-400">
                  {campaign.totalDonated} <span className="text-sm text-slate-400">MATIC</span>
                </span>
                <span className="text-xs text-slate-400">Goal: {campaign.targetAmount} MATIC</span>
              </div>

              {/* Progress */}
              <div className="w-full h-2.5 rounded-full bg-slate-950 overflow-hidden border border-slate-800">
                <div
                  className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                  style={{ width: `${fundedPercent}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-xs text-slate-400 font-mono">
                <span>{fundedPercent}% Funded</span>
                <span>{campaign.donorCount} Donors</span>
              </div>
            </div>

            {/* Escrow vs Released Breakdown */}
            <div className="grid grid-cols-2 gap-3 pt-2 text-xs font-mono">
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-400 text-[10px] uppercase block">Locked in Escrow</span>
                <span className="text-cyan-400 font-bold text-base block mt-0.5">
                  {campaign.escrowBalance} MATIC
                </span>
              </div>
              <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
                <span className="text-slate-400 text-[10px] uppercase block">Released to NGO</span>
                <span className="text-teal-400 font-bold text-base block mt-0.5">
                  {campaign.totalReleased} MATIC
                </span>
              </div>
            </div>

            {/* Big Donate Button */}
            <button
              onClick={() => setIsDonationModalOpen(true)}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-xl shadow-emerald-900/40 transition flex items-center justify-center gap-2"
            >
              <Coins className="w-4 h-4" />
              <span>Donate to This Campaign</span>
            </button>

            {/* Security Guarantee */}
            <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-[11px] text-slate-300 space-y-1">
              <span className="text-emerald-400 font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" />
                Anti-Misappropriation Rule:
              </span>
              <p className="leading-relaxed">
                Funds are held in contract <code className="text-emerald-300 font-mono">0x9480...8B67</code>. They are released ONLY when milestones below achieve multi-signature approval.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Phased Milestones Breakdown */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
              Milestone-Based Fund Release Architecture
            </span>
            <h3 className="text-xl font-bold text-slate-100 mt-0.5">
              Phased Execution & Evidence Roadmap
            </h3>
          </div>
          <div className="text-xs font-mono text-slate-400">
            {campaign.milestones.length} Defined Tranches
          </div>
        </div>

        <div className="space-y-4">
          {campaign.milestones.map((milestone, idx) => {
            const isReleased = milestone.status === 'released';
            const isSubmitted = milestone.status === 'evidence_submitted';

            return (
              <div
                key={milestone.id}
                className={`p-5 rounded-2xl border transition-all ${
                  isReleased
                    ? 'bg-emerald-950/15 border-emerald-500/30'
                    : isSubmitted
                    ? 'bg-amber-950/15 border-amber-500/30'
                    : 'bg-slate-950/50 border-slate-800'
                }`}
              >
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center text-xs font-bold font-mono mt-0.5 flex-shrink-0 ${
                        isReleased
                          ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                          : isSubmitted
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {isReleased ? <Check className="w-4 h-4" /> : idx + 1}
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="font-bold text-slate-100 text-sm">{milestone.title}</h4>
                        {/* Status Badge */}
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider font-semibold ${
                            isReleased
                              ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                              : isSubmitted
                              ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                              : 'bg-slate-800 text-slate-400 border border-slate-700'
                          }`}
                        >
                          {isReleased
                            ? 'Funds Released'
                            : isSubmitted
                            ? 'Evidence Submitted • Pending Multi-Sig (2/3)'
                            : 'Pending Completion'}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {milestone.description}
                      </p>

                      {/* Evidence Link if available */}
                      {milestone.evidenceCID && (
                        <div className="pt-2 flex flex-wrap items-center gap-3 text-xs">
                          <span className="text-slate-400 flex items-center gap-1 font-mono text-[11px]">
                            <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
                            IPFS CID: <code className="text-cyan-300">{milestone.evidenceCID.slice(0, 14)}...</code>
                          </span>

                          <button
                            onClick={() => {
                              const doc = ipfsDocuments.find(d => d.cid === milestone.evidenceCID) || {
                                cid: milestone.evidenceCID!,
                                fileName: milestone.evidenceTitle || 'Milestone Evidence Document.pdf',
                                fileType: 'application/pdf',
                                category: 'invoice' as const,
                                sizeBytes: 2450000,
                                uploadedBy: campaign.ngoName,
                                sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
                                timestamp: milestone.evidenceSubmittedAt || new Date().toISOString(),
                                description: milestone.evidenceDescription || 'Milestone verification proof.',
                              };
                              setSelectedIpfsDoc(doc);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-cyan-950/60 hover:bg-cyan-900/60 border border-cyan-500/30 text-cyan-300 text-[11px] font-semibold transition flex items-center gap-1"
                          >
                            <FileText className="w-3 h-3" />
                            <span>Inspect IPFS Evidence & Invoices</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right side: Amount & Release Info */}
                  <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-start gap-2 text-right">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block font-mono">Allocation</span>
                      <span className="font-bold text-slate-200 text-sm font-mono">
                        {milestone.requiredAmount} MATIC
                      </span>
                    </div>

                    {isReleased && milestone.releaseTxHash && (
                      <button
                        onClick={() => {
                          setSelectedTxHash(milestone.releaseTxHash!);
                          setActivePage('explorer');
                        }}
                        className="text-[10px] text-emerald-400 hover:text-emerald-300 font-mono flex items-center gap-1 underline"
                      >
                        Tx: {milestone.releaseTxHash.slice(0, 8)}...
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* On-Chain Transaction Audit Log for this Campaign */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <h3 className="text-base font-bold text-slate-100 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Immutable Blockchain Ledger Entries</span>
          </h3>
          <span className="text-xs text-slate-400 font-mono">
            {campaignTxs.length} Transactions Linked
          </span>
        </div>

        {campaignTxs.length === 0 ? (
          <p className="text-xs text-slate-400">No transactions recorded on this campaign yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-mono">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-[11px]">
                  <th className="py-2 px-3">Event Type</th>
                  <th className="py-2 px-3">Tx Hash</th>
                  <th className="py-2 px-3">Block</th>
                  <th className="py-2 px-3">Value</th>
                  <th className="py-2 px-3">Timestamp</th>
                  <th className="py-2 px-3 text-right">Verification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {campaignTxs.map(tx => (
                  <tr key={tx.id} className="hover:bg-slate-850/50 transition">
                    <td className="py-2.5 px-3">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px]">
                        {tx.eventType}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-300 font-mono truncate max-w-[140px]">
                      {tx.txHash}
                    </td>
                    <td className="py-2.5 px-3 text-slate-400">{tx.blockNumber}</td>
                    <td className="py-2.5 px-3 font-semibold text-emerald-400">
                      {tx.value > 0 ? `${tx.value} MATIC` : '0 MATIC'}
                    </td>
                    <td className="py-2.5 px-3 text-slate-400">
                      {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => {
                          setSelectedTxHash(tx.txHash);
                          setActivePage('explorer');
                        }}
                        className="text-emerald-400 hover:text-emerald-300 underline inline-flex items-center gap-1"
                      >
                        Verify
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
