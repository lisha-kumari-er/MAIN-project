import React from 'react';
import {
  ShieldCheck,
  Lock,
  FileCheck2,
  HardDrive,
  Users,
  Coins,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Layers,
  Sparkles,
  ExternalLink,
  ChevronRight,
  TrendingUp,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FundFlowDiagram } from '../common/FundFlowDiagram';

export const LandingPage: React.FC = () => {
  const { campaigns, stats, setActivePage, setSelectedCampaignId, setIsDonationModalOpen } = useApp();

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative pt-12 pb-8 overflow-hidden">
        {/* Subtle background glow effect */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -z-10"></div>

        <div className="max-w-5xl mx-auto text-center px-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-xs font-mono mb-6">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Smart Contract Milestone Escrow & Multi-Sig DAO Verification
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-100 tracking-tight leading-tight">
            Blockchain-Based Donation <br className="hidden sm:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
              Transaction Tracking
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed">
            Transparent donations. Milestone-based fund release. Verifiable impact.
            Ensuring every single token remains locked in smart contracts until real on-ground evidence is verified by multi-signature trustees.
          </p>

          {/* Call to Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => setActivePage('campaigns')}
              className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-xl shadow-emerald-900/40 transition flex items-center gap-2 active:scale-95"
            >
              <span>Explore Campaigns</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => {
                setSelectedCampaignId(1);
                setIsDonationModalOpen(true);
              }}
              className="px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-emerald-300 font-semibold text-sm border border-slate-700 hover:border-emerald-500/40 transition flex items-center gap-2"
            >
              <Coins className="w-4 h-4 text-emerald-400" />
              <span>Donate to Escrow</span>
            </button>
            <button
              onClick={() => setActivePage('transparency')}
              className="px-6 py-3.5 rounded-xl bg-slate-900/50 hover:bg-slate-800 text-slate-300 hover:text-white font-medium text-sm border border-slate-800 transition flex items-center gap-2"
            >
              <ShieldCheck className="w-4 h-4 text-slate-400" />
              <span>View Transparency</span>
            </button>
          </div>

          {/* Quick College Demonstration Visual Pipeline */}
          <div className="mt-12 p-3.5 rounded-2xl bg-slate-900/80 border border-slate-800 max-w-4xl mx-auto">
            <div className="text-[11px] font-mono text-slate-400 uppercase tracking-wider mb-2 font-semibold">
              End-to-End Trust Architecture
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
              <span className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-200">DONOR</span>
              <span className="text-emerald-400">↓</span>
              <span className="px-2.5 py-1 rounded bg-emerald-950/60 border border-emerald-500/30 text-emerald-400">BLOCKCHAIN</span>
              <span className="text-emerald-400">↓</span>
              <span className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-200">ESCROW</span>
              <span className="text-emerald-400">↓</span>
              <span className="px-2.5 py-1 rounded bg-cyan-950/60 border border-cyan-500/30 text-cyan-400">MILESTONE</span>
              <span className="text-emerald-400">↓</span>
              <span className="px-2.5 py-1 rounded bg-amber-950/60 border border-amber-500/30 text-amber-400">NGO APPROVAL (2/3)</span>
              <span className="text-emerald-400">↓</span>
              <span className="px-2.5 py-1 rounded bg-slate-950 border border-slate-800 text-slate-200">BENEFICIARY</span>
              <span className="text-emerald-400">↓</span>
              <span className="px-2.5 py-1 rounded bg-cyan-950/60 border border-cyan-500/30 text-cyan-300">PROOF / IPFS</span>
            </div>
          </div>
        </div>
      </section>

      {/* Live Statistics Cards */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Total Donated</span>
              <Coins className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-slate-100 font-mono">
              {stats.totalDonated.toFixed(2)} <span className="text-xs text-slate-400">MATIC</span>
            </div>
            <div className="text-[11px] text-emerald-400 mt-1 flex items-center gap-1 font-mono">
              <CheckCircle2 className="w-3 h-3" /> 100% on-chain recorded
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Currently in Escrow</span>
              <Lock className="w-4 h-4 text-cyan-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-cyan-400 font-mono">
              {stats.totalInEscrow.toFixed(2)} <span className="text-xs text-slate-400">MATIC</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              Locked until milestones verified
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Disbursed via Multi-Sig</span>
              <TrendingUp className="w-4 h-4 text-teal-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-teal-300 font-mono">
              {stats.totalReleased.toFixed(2)} <span className="text-xs text-slate-400">MATIC</span>
            </div>
            <div className="text-[11px] text-teal-400 mt-1 font-mono">
              Released upon 2/3 consensus
            </div>
          </div>

          <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm">
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Verified NGOs & Projects</span>
              <ShieldCheck className="w-4 h-4 text-purple-400" />
            </div>
            <div className="text-2xl sm:text-3xl font-bold text-slate-100 font-mono">
              {stats.verifiedNgosCount} <span className="text-xs text-slate-400">NGOs</span> / {stats.activeCampaignsCount} <span className="text-xs text-slate-400">Campaigns</span>
            </div>
            <div className="text-[11px] text-slate-400 mt-1 font-mono">
              {stats.completedMilestonesCount} milestones completed
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Fund Flow Section */}
      <section className="max-w-7xl mx-auto px-4">
        <FundFlowDiagram />
      </section>

      {/* The Problem vs Our Solution */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
            The Fundamental Paradigm Shift
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-100 mt-1">
            Traditional Philanthropy vs. Smart Contract Escrow
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Traditional Charity Problems */}
          <div className="p-6 rounded-2xl bg-rose-950/20 border border-rose-500/20 text-slate-300 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-center text-rose-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-rose-300 text-lg">Traditional Donation System</h3>
            </div>
            <ul className="space-y-3 text-xs leading-relaxed text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-rose-400 font-bold">•</span>
                <span><strong>100% Upfront Lump-Sum Transfer:</strong> NGOs receive all money instantly without obligation to deliver future milestones.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-400 font-bold">•</span>
                <span><strong>Zero Ground Traceability:</strong> Donors receive annual generic glossy PDFs rather than cryptographically verifiable invoices or GPS evidence.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-400 font-bold">•</span>
                <span><strong>Single Point of Failure:</strong> One corrupt individual in an NGO can divert or misuse funds without multi-stakeholder consensus.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-rose-400 font-bold">•</span>
                <span><strong>Manipulable Off-Chain Records:</strong> Databases and internal spreadsheets can be altered retroactively without an immutable audit trail.</span>
              </li>
            </ul>
          </div>

          {/* BlockTrace Smart Solution */}
          <div className="p-6 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 text-slate-300 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="font-bold text-emerald-300 text-lg">Our Blockchain Escrow Solution</h3>
            </div>
            <ul className="space-y-3 text-xs leading-relaxed text-slate-300">
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">•</span>
                <span><strong>Milestone-Locked Escrow:</strong> Smart contracts hold funds in trust. Capital is unlocked in phased tranches as work is completed.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">•</span>
                <span><strong>Decentralized IPFS Proofs:</strong> Invoices, bills, and lab results are pinned to IPFS, storing content-addressed tamper-proof CIDs on-chain.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">•</span>
                <span><strong>2-of-3 Multi-Signature Quorum:</strong> Minimum threshold of independent trustees must cryptographically sign before any release transaction executes.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-emerald-400 font-bold">•</span>
                <span><strong>Public Ledger Immutability:</strong> Every donation, signature, and release is permanently recorded on Polygon Amoy / Sepolia testnets.</span>
              </li>
            </ul>
          </div>
        </div>
      </section>

      {/* Featured Campaigns Grid */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-8">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
              Live Verified Campaigns
            </span>
            <h2 className="text-2xl font-bold text-slate-100 mt-0.5">
              Active Milestone Escrow Projects
            </h2>
          </div>
          <button
            onClick={() => setActivePage('campaigns')}
            className="text-xs text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 self-start sm:self-auto"
          >
            <span>View All Campaigns</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {campaigns.slice(0, 3).map(campaign => {
            const fundedPercent = Math.min(100, Math.round((campaign.totalDonated / campaign.targetAmount) * 100));
            const releasedPercent = Math.round((campaign.totalReleased / campaign.targetAmount) * 100);

            return (
              <div
                key={campaign.id}
                className="rounded-2xl border border-slate-800 bg-slate-900/90 overflow-hidden flex flex-col justify-between hover:border-slate-700 transition shadow-lg group"
              >
                <div>
                  {/* Cover Image */}
                  <div className="relative h-44 overflow-hidden">
                    <img
                      src={campaign.coverImageUrl}
                      alt={campaign.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-full bg-slate-950/80 backdrop-blur-md border border-slate-700 text-slate-200 text-[11px] font-mono">
                        {campaign.category}
                      </span>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className="px-2.5 py-1 rounded-full bg-emerald-950/80 backdrop-blur-md border border-emerald-500/40 text-emerald-400 text-[11px] font-mono flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Escrow Protected
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-5">
                    <div className="text-[11px] text-emerald-400 font-medium">
                      By {campaign.ngoName}
                    </div>
                    <h3 className="font-bold text-slate-100 text-base mt-1 line-clamp-1 group-hover:text-emerald-400 transition">
                      {campaign.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                      {campaign.summary}
                    </p>

                    {/* Progress Bar */}
                    <div className="mt-4 space-y-1.5">
                      <div className="flex justify-between text-xs font-mono">
                        <span className="text-slate-300 font-semibold">{campaign.totalDonated} MATIC raised</span>
                        <span className="text-slate-400">{campaign.targetAmount} MATIC Goal</span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-slate-950 overflow-hidden border border-slate-800 relative">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{ width: `${fundedPercent}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-[11px] text-slate-400 font-mono pt-1">
                        <span>{fundedPercent}% Funded</span>
                        <span className="text-cyan-400">{campaign.escrowBalance} MATIC in Escrow</span>
                      </div>
                    </div>

                    {/* Milestones count */}
                    <div className="mt-4 pt-3 border-t border-slate-850 flex items-center justify-between text-xs text-slate-400">
                      <span>{campaign.milestones.length} Defined Milestones</span>
                      <span className="text-emerald-400 font-mono">
                        {campaign.milestones.filter(m => m.status === 'released').length} Released
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Footer */}
                <div className="p-5 pt-0 flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedCampaignId(campaign.id);
                      setActivePage('campaign-detail');
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold transition text-center"
                  >
                    View Details & Proofs
                  </button>
                  <button
                    onClick={() => {
                      setSelectedCampaignId(campaign.id);
                      setIsDonationModalOpen(true);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow"
                  >
                    Donate
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* The 3-Layer Architecture Overview */}
      <section className="max-w-7xl mx-auto px-4">
        <div className="p-8 rounded-3xl bg-slate-900/70 border border-slate-800">
          <div className="max-w-3xl mb-8">
            <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
              System Architecture Principle
            </span>
            <h2 className="text-2xl font-bold text-slate-100 mt-1">
              Strict 3-Tier Layering: On-Chain, Off-Chain & IPFS
            </h2>
            <p className="text-xs text-slate-300 mt-2 leading-relaxed">
              We never claim that off-chain databases are immutable. Every layer has a well-defined boundary to ensure speed without compromising trust.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-5 rounded-2xl bg-slate-950/80 border border-emerald-500/30 space-y-3">
              <div className="flex items-center gap-2 text-emerald-400 font-bold text-sm">
                <Layers className="w-4 h-4" />
                <span>1. ON-CHAIN (Polygon/Sepolia)</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 font-mono">
                <li>• Donation balances</li>
                <li>• Escrow fund locking</li>
                <li>• Milestone IDs & targets</li>
                <li>• Multi-sig quorum signatures</li>
                <li>• Release execution records</li>
                <li>• IPFS CIDs & Tx Hashes</li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-slate-950/80 border border-cyan-500/30 space-y-3">
              <div className="flex items-center gap-2 text-cyan-400 font-bold text-sm">
                <HardDrive className="w-4 h-4" />
                <span>2. IPFS DECENTRALIZED STORAGE</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 font-mono">
                <li>• Vendor tax invoices</li>
                <li>• Geotagged work site photos</li>
                <li>• Groundwater lab test assays</li>
                <li>• Student roster deliveries</li>
                <li>• NGO 80G tax exemption certificates</li>
                <li>• Tamper-proof content hashes</li>
              </ul>
            </div>

            <div className="p-5 rounded-2xl bg-slate-950/80 border border-amber-500/30 space-y-3">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-sm">
                <Users className="w-4 h-4" />
                <span>3. OFF-CHAIN (Postgres/Supabase)</span>
              </div>
              <ul className="text-xs text-slate-300 space-y-1.5 font-mono">
                <li>• User & donor profiles</li>
                <li>• NGO background bios</li>
                <li>• UI search & filter indexes</li>
                <li>• Notification logs</li>
                <li>• Speed-optimized analytics</li>
                <li>• Cached event streams</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="max-w-5xl mx-auto px-4 text-center">
        <div className="p-8 sm:p-12 rounded-3xl bg-gradient-to-br from-emerald-950/50 via-slate-900 to-teal-950/50 border border-emerald-500/30 shadow-2xl">
          <h2 className="text-3xl font-bold text-white tracking-tight">
            Ready to Experience Radical Philanthropic Transparency?
          </h2>
          <p className="text-sm text-slate-300 max-w-xl mx-auto mt-3 leading-relaxed">
            Test the entire smart contract lifecycle in your browser. Donate to an escrow, inspect IPFS invoices, and test 2-of-3 multi-signature approvals.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <button
              onClick={() => setActivePage('campaigns')}
              className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm transition shadow-lg"
            >
              Start Exploring Projects
            </button>
            <button
              onClick={() => setActivePage('signer-portal')}
              className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 font-semibold text-sm border border-amber-500/30 transition"
            >
              Test Multi-Sig Approvals Portal (2/3)
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
