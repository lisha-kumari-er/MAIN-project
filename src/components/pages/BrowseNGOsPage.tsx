import React from 'react';
import {
  Building2,
  ShieldCheck,
  CheckCircle2,
  FileText,
  Users,
  Lock,
  ExternalLink,
  ChevronRight,
  HardDrive,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const BrowseNGOsPage: React.FC = () => {
  const { ngos, campaigns, setActivePage, setSelectedCampaignId, setSelectedIpfsDoc } = useApp();

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6">
        <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
          Platform Governance
        </span>
        <h1 className="text-3xl font-bold text-slate-100 mt-1">
          Verified Non-Governmental Organizations (NGOs)
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          All registered NGOs undergo rigorous multi-point validation, including FCRA registration, 80G tax exemption, and multi-signature trustee governance binding.
        </p>
      </div>

      {/* NGOs Grid */}
      <div className="space-y-6">
        {ngos.map(ngo => {
          const ngoCampaigns = campaigns.filter(c => c.ngoId === ngo.id);
          const isVerified = ngo.verificationStatus === 'verified';

          return (
            <div
              key={ngo.id}
              className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition shadow-lg space-y-6"
            >
              {/* Top Row */}
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-slate-950 border border-slate-800 p-2 flex items-center justify-center flex-shrink-0">
                    <img
                      src={ngo.logoUrl}
                      alt={ngo.name}
                      className="w-full h-full object-contain"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-slate-100 text-lg">{ngo.name}</h3>
                      {isVerified ? (
                        <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 text-xs font-mono font-semibold flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          VERIFIED NGO
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-400 text-xs font-mono font-semibold">
                          UNDER REVIEW
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed max-w-3xl">
                      {ngo.description}
                    </p>
                    <div className="flex flex-wrap items-center gap-4 mt-2 text-xs font-mono text-slate-400">
                      <span>Reg: <strong className="text-slate-200">{ngo.registrationNumber}</strong></span>
                      {ngo.foundedYear && (
                        <>
                          <span>•</span>
                          <span>Founded: <strong className="text-slate-200">{ngo.foundedYear}</strong></span>
                        </>
                      )}
                      {ngo.headquarters && (
                        <>
                          <span>•</span>
                          <span>HQ: <strong className="text-slate-200">{ngo.headquarters}</strong></span>
                        </>
                      )}
                      <span>•</span>
                      <span>Website: <a href={ngo.websiteUrl || `https://${ngo.website || 'example.org'}`} target="_blank" rel="noreferrer" className="text-emerald-400 hover:underline">{ngo.websiteUrl || ngo.website || 'Official Site'}</a></span>
                    </div>
                  </div>
                </div>

                {/* Treasury & Multi-Sig stats */}
                <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 text-xs font-mono space-y-1.5 min-w-[240px]">
                  <div className="text-slate-500 text-[10px] uppercase font-semibold">
                    Multi-Signature Governance
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Quorum Requirement:</span>
                    <strong className="text-amber-400 font-bold">{ngo.requiredApprovals} of {ngo.signers?.length || 3} Signers</strong>
                  </div>
                  <div className="flex justify-between text-slate-300">
                    <span>Active Campaigns:</span>
                    <strong className="text-slate-100">{ngoCampaigns.length} Projects</strong>
                  </div>
                  <div className="text-slate-400 text-[10px] truncate pt-1 border-t border-slate-800">
                    Treasury: {ngo.treasuryWallet}
                  </div>
                </div>
              </div>

              {/* Verified Legal & IPFS Documents */}
              <div className="pt-4 border-t border-slate-850">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-2 font-mono">
                  Verified Trust & Legal Artifacts (Pinned to IPFS)
                </span>
                <div className="flex flex-wrap gap-2">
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
                          sizeBytes: 1540000,
                          uploadedBy: ngo.name,
                          sha256Hash: '4a6b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852c99',
                          timestamp: doc.verifiedAt,
                          description: `Official verified ${doc.name} for ${ngo.name}`,
                        });
                      }}
                      className="px-3 py-1.5 rounded-lg bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-mono flex items-center gap-1.5 transition"
                    >
                      <HardDrive className="w-3.5 h-3.5 text-cyan-400" />
                      <span>{doc.name}</span>
                      <span className="text-[10px] text-emerald-400">✓</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Active Campaigns by this NGO */}
              <div className="pt-4 border-t border-slate-850">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-3 font-mono">
                  Campaigns Run by {ngo.name} ({ngoCampaigns.length})
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {ngoCampaigns.map(camp => (
                    <div
                      key={camp.id}
                      onClick={() => {
                        setSelectedCampaignId(camp.id);
                        setActivePage('campaign-detail');
                      }}
                      className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 transition cursor-pointer flex items-center justify-between group"
                    >
                      <div>
                        <div className="font-semibold text-slate-200 text-xs group-hover:text-emerald-400 transition">
                          {camp.title}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                          {camp.totalDonated} / {camp.targetAmount} MATIC • {camp.milestones.length} Milestones
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
