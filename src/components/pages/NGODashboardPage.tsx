import React, { useState } from 'react';
import {
  Building2,
  Plus,
  Lock,
  Upload,
  HardDrive,
  FileCheck2,
  CheckCircle2,
  AlertCircle,
  Coins,
  ArrowRight,
  ShieldCheck,
  Send,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useWeb3 } from '../../context/Web3Context';

export const NGODashboardPage: React.FC = () => {
  const { ngos, campaigns, createCampaign, submitEvidence, requestRelease, releaseRequests, setSelectedIpfsDoc, setActivePage } = useApp();
  const { currentPersona } = useWeb3();

  // Active NGO for this persona (defaults to NGO 1: Asha Clean Water)
  const ngo = ngos.find(n => n.id === currentPersona.ngoId) || ngos[0];
  const ngoCampaigns = campaigns.filter(c => c.ngoId === (ngo?.id || 1));

  // Modals state
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEvidenceModal, setShowEvidenceModal] = useState(false);
  const [selectedMilestoneForEvidence, setSelectedMilestoneForEvidence] = useState<{ campaignId: number; milestoneId: number } | null>(null);

  // New Campaign Form State
  const [campTitle, setCampTitle] = useState('');
  const [campCategory, setCampCategory] = useState('Clean Water');
  const [campTarget, setCampTarget] = useState('5.0');
  const [campSummary, setCampSummary] = useState('');
  const [campBeneficiary, setCampBeneficiary] = useState('');
  const [campCoverImage, setCampCoverImage] = useState('https://images.unsplash.com/photo-1541252260730-0412e8e2108e?w=800&auto=format&fit=crop&q=60');

  // Evidence Form State
  const [evidenceTitle, setEvidenceTitle] = useState('Vendor Equipment Invoice & Geotagged Site Photo');
  const [evidenceCategory, setEvidenceCategory] = useState<'invoice' | 'receipt' | 'site_photo' | 'audit_report'>('invoice');
  const [evidenceDesc, setEvidenceDesc] = useState('Tax invoice issued by authorized vendor along with GPS-tagged installation proof.');
  const [simulatedFile, setSimulatedFile] = useState<string>('water_treatment_delivery_receipt.pdf');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle Campaign Creation
  const handleCreateCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!campTitle || !campTarget) return;

    setIsSubmitting(true);
    const target = parseFloat(campTarget);

    await createCampaign({
      ngoId: ngo.id,
      ngoName: ngo.name,
      title: campTitle,
      category: campCategory,
      summary: campSummary,
      description: campSummary,
      beneficiaryInfo: campBeneficiary,
      targetAmount: target,
      coverImageUrl: campCoverImage,
      milestones: [
        {
          title: 'Phase 1: Initial Equipment Procurement & Soil Test',
          description: 'Geotechnical soil report and vendor payment for filtration membrane.',
          requiredAmount: (target * 0.4).toFixed(2),
        },
        {
          title: 'Phase 2: Pipe Installation & Civil Construction',
          description: 'Laying distribution pipeline and community storage tanks.',
          requiredAmount: (target * 0.4).toFixed(2),
        },
        {
          title: 'Phase 3: Community Commissioning & Lab Water Assay',
          description: 'Final commissioning and independent laboratory potability certification.',
          requiredAmount: (target * 0.2).toFixed(2),
        },
      ],
    });

    setIsSubmitting(false);
    setShowCreateModal(false);
    setCampTitle('');
    setCampSummary('');
  };

  // Handle Evidence Submission
  const handleSubmitEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMilestoneForEvidence) return;

    setIsSubmitting(true);
    const res = await submitEvidence({
      campaignId: selectedMilestoneForEvidence.campaignId,
      milestoneId: selectedMilestoneForEvidence.milestoneId,
      title: evidenceTitle,
      description: evidenceDesc,
      category: evidenceCategory,
      fileName: simulatedFile,
      fileSize: 2150000,
    });

    setIsSubmitting(false);
    setShowEvidenceModal(false);
    setSelectedMilestoneForEvidence(null);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
            NGO Administrative Operations
          </span>
          <h1 className="text-3xl font-bold text-slate-100 mt-1">
            {ngo?.name || 'NGO Operations Console'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage your campaigns, upload IPFS milestone proofs, and submit multi-signature release requests.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow"
          >
            <Plus className="w-4 h-4" />
            <span>Launch New Escrow Campaign</span>
          </button>
        </div>
      </div>

      {/* NGO Governance Card */}
      <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-mono">
        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-slate-500 uppercase block text-[10px]">Verification Status</span>
          <span className="text-emerald-400 font-bold text-sm block mt-0.5 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5" /> Verified Organization
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-slate-500 uppercase block text-[10px]">Registration / FCRA</span>
          <span className="text-slate-200 font-bold text-sm block mt-0.5">
            {ngo?.registrationNumber}
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-slate-500 uppercase block text-[10px]">Multi-Sig Quorum</span>
          <span className="text-amber-400 font-bold text-sm block mt-0.5">
            {ngo?.requiredApprovals} of {ngo?.signers?.length || 3} Signers Required
          </span>
        </div>

        <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800">
          <span className="text-slate-500 uppercase block text-[10px]">Treasury Wallet</span>
          <span className="text-slate-300 font-mono text-xs truncate block mt-0.5">
            {ngo?.treasuryWallet}
          </span>
        </div>
      </div>

      {/* Campaigns & Milestone Management */}
      <div className="space-y-6">
        <h2 className="text-lg font-bold text-slate-100 flex items-center gap-2">
          <span>Active Escrow Campaigns & Milestones</span>
          <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300">
            {ngoCampaigns.length}
          </span>
        </h2>

        {ngoCampaigns.map(camp => (
          <div
            key={camp.id}
            className="p-6 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-6 shadow-md"
          >
            {/* Campaign Summary Row */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
              <div>
                <span className="text-[11px] text-emerald-400 font-mono uppercase font-semibold">
                  Campaign ID #{camp.id} • {camp.category}
                </span>
                <h3 className="text-xl font-bold text-slate-100 mt-0.5">{camp.title}</h3>
              </div>

              <div className="flex items-center gap-4 text-xs font-mono">
                <div className="text-right">
                  <span className="text-slate-500 block text-[10px]">Funded / Target</span>
                  <span className="text-slate-200 font-bold">{camp.totalDonated} / {camp.targetAmount} MATIC</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 block text-[10px]">In Smart Escrow</span>
                  <span className="text-cyan-400 font-bold">{camp.escrowBalance} MATIC</span>
                </div>
                <div className="text-right">
                  <span className="text-slate-500 block text-[10px]">Disbursed</span>
                  <span className="text-teal-400 font-bold">{camp.totalReleased} MATIC</span>
                </div>
              </div>
            </div>

            {/* Milestones Action Table */}
            <div className="space-y-3">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-400 font-semibold block">
                Milestones & Escrow Release Actions
              </span>

              {camp.milestones.map((m, idx) => {
                const isReleased = m.status === 'released';
                const isSubmitted = m.status === 'evidence_submitted';
                const isPending = m.status === 'pending';

                // Check if a release request exists
                const existingReq = releaseRequests.find(
                  r => r.campaignId === camp.id && r.milestoneId === m.id
                );

                return (
                  <div
                    key={m.id}
                    className={`p-4 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs ${
                      isReleased
                        ? 'bg-emerald-950/10 border-emerald-500/20'
                        : isSubmitted
                        ? 'bg-amber-950/10 border-amber-500/20'
                        : 'bg-slate-950/40 border-slate-850'
                    }`}
                  >
                    <div className="space-y-1 max-w-xl">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-slate-100">{idx + 1}. {m.title}</span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-mono uppercase font-semibold ${
                            isReleased
                              ? 'bg-emerald-500/20 text-emerald-400'
                              : isSubmitted
                              ? 'bg-amber-500/20 text-amber-400'
                              : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {isReleased
                            ? 'Funds Disbursed to Treasury'
                            : isSubmitted
                            ? 'Evidence Pinned • Awaiting Multi-Sig'
                            : 'In Progress'}
                        </span>
                      </div>
                      <p className="text-slate-400 text-[11px]">{m.description}</p>
                      {m.evidenceCID && (
                        <div className="text-[11px] font-mono text-cyan-400 flex items-center gap-1 mt-1">
                          <HardDrive className="w-3 h-3" />
                          <span>IPFS CID: {m.evidenceCID.slice(0, 16)}...</span>
                        </div>
                      )}
                    </div>

                    <div className="flex items-center gap-3 self-end md:self-center">
                      <div className="text-right font-mono">
                        <span className="text-[10px] text-slate-500 block uppercase">Tranche Amount</span>
                        <span className="font-bold text-slate-200">{m.requiredAmount} MATIC</span>
                      </div>

                      {/* Action buttons */}
                      {isPending && (
                        <button
                          onClick={() => {
                            setSelectedMilestoneForEvidence({ campaignId: camp.id, milestoneId: m.id });
                            setShowEvidenceModal(true);
                          }}
                          className="px-3 py-1.5 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white font-semibold flex items-center gap-1 transition shadow"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>Submit IPFS Evidence</span>
                        </button>
                      )}

                      {isSubmitted && !existingReq && (
                        <button
                          onClick={() => requestRelease(camp.id, m.id)}
                          className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-semibold flex items-center gap-1 transition shadow"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Request Multi-Sig Release</span>
                        </button>
                      )}

                      {existingReq && !isReleased && (
                        <div className="px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-700 text-amber-300 font-mono text-[11px] flex items-center gap-1">
                          <FileCheck2 className="w-3.5 h-3.5" />
                          <span>Quorum: {existingReq.currentApprovals}/{existingReq.requiredApprovals} Signed</span>
                        </div>
                      )}

                      {isReleased && (
                        <div className="px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 font-mono text-[11px] flex items-center gap-1">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Disbursed</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      {/* Modal: Create Campaign */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="font-bold text-slate-100 text-base">Launch New Escrow Campaign</h3>
            <p className="text-xs text-slate-400">
              Campaigns enforce phased milestone releases on the blockchain.
            </p>

            <form onSubmit={handleCreateCampaign} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Campaign Title</label>
                <input
                  type="text"
                  required
                  value={campTitle}
                  onChange={e => setCampTitle(e.target.value)}
                  placeholder="e.g. Solar Micro-Grid for Rural Clinic"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Category</label>
                  <select
                    value={campCategory}
                    onChange={e => setCampCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
                  >
                    <option>Clean Water</option>
                    <option>Education & STEM</option>
                    <option>Environment & Forestry</option>
                    <option>Healthcare</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Target Amount (MATIC)</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    value={campTarget}
                    onChange={e => setCampTarget(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Summary & Impact Goal</label>
                <textarea
                  rows={2}
                  value={campSummary}
                  onChange={e => setCampSummary(e.target.value)}
                  placeholder="Describe what this campaign accomplishes and how beneficiaries will be assisted..."
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Beneficiary Location</label>
                <input
                  type="text"
                  value={campBeneficiary}
                  onChange={e => setCampBeneficiary(e.target.value)}
                  placeholder="e.g. 500 Rural families in Satara District"
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold"
                >
                  {isSubmitting ? 'Deploying...' : 'Deploy Campaign'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Submit Milestone Evidence to IPFS */}
      {showEvidenceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4 shadow-2xl text-xs">
            <div className="flex items-center gap-2">
              <HardDrive className="w-4 h-4 text-cyan-400" />
              <h3 className="font-bold text-slate-100 text-base">Pin Milestone Proof to IPFS</h3>
            </div>
            <p className="text-slate-400">
              Decentralized storage saves gas by generating a cryptographic CID hash recorded on-chain.
            </p>

            <form onSubmit={handleSubmitEvidence} className="space-y-3">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Proof Document Title</label>
                <input
                  type="text"
                  required
                  value={evidenceTitle}
                  onChange={e => setEvidenceTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Proof Category</label>
                  <select
                    value={evidenceCategory}
                    onChange={e => setEvidenceCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
                  >
                    <option value="invoice">Tax Invoice / Bill</option>
                    <option value="site_photo">Geotagged Photo</option>
                    <option value="audit_report">Independent Lab Test</option>
                    <option value="receipt">Beneficiary Receipt</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Simulated File Attachment</label>
                  <input
                    type="text"
                    value={simulatedFile}
                    onChange={e => setSimulatedFile(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 font-mono text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Technical Audit Summary</label>
                <textarea
                  rows={2}
                  value={evidenceDesc}
                  onChange={e => setEvidenceDesc(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200"
                />
              </div>

              <div className="p-3 rounded-xl bg-cyan-950/20 border border-cyan-500/20 text-cyan-300 text-[11px]">
                Computing SHA-256 integrity hash & IPFS content-addressed hash (CIDv1).
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEvidenceModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold"
                >
                  {isSubmitting ? 'Uploading to IPFS...' : 'Upload & Pin Proof'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
