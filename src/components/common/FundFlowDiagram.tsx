import React, { useState } from 'react';
import {
  Wallet,
  ArrowRight,
  ShieldAlert,
  Coins,
  Lock,
  Flag,
  Users,
  CheckCircle2,
  Building2,
  HeartHandshake,
  FileCode,
  Info,
} from 'lucide-react';

interface Stage {
  id: string;
  name: string;
  layer: 'ON-CHAIN' | 'OFF-CHAIN' | 'IPFS';
  icon: any;
  summary: string;
  smartContractFunction: string;
  whyItMatters: string;
}

const STAGES: Stage[] = [
  {
    id: 'donor',
    name: '1. Donor Wallet',
    layer: 'ON-CHAIN',
    icon: Wallet,
    summary: 'Donor connects Web3 wallet (MetaMask) and signs payment in testnet MATIC/ETH.',
    smartContractFunction: 'eth_sendTransaction { value: donationAmount }',
    whyItMatters: 'Direct peer-to-contract transfer without intermediary payment gateway commissions or banking delays.',
  },
  {
    id: 'contract',
    name: '2. Smart Contract',
    layer: 'ON-CHAIN',
    icon: FileCode,
    summary: 'DonationEscrow.sol receives funds and emits the immutable DonationReceived event.',
    smartContractFunction: 'donate(uint256 campaignId) payable nonReentrant',
    whyItMatters: 'Every rupee or wei donated is permanently stamped with block number and donor address on public ledger.',
  },
  {
    id: 'escrow',
    name: '3. Escrow Lock',
    layer: 'ON-CHAIN',
    icon: Lock,
    summary: 'Funds remain locked in smart contract storage. The NGO cannot access them upfront.',
    smartContractFunction: 'campaigns[id].escrowBalance += msg.value',
    whyItMatters: 'Eliminates 100% of upfront fund diversion. NGOs must prove real progress before claiming a single cent.',
  },
  {
    id: 'milestone',
    name: '4. Milestone Evidence',
    layer: 'IPFS',
    icon: Flag,
    summary: 'NGO completes phase (e.g. soil survey, vendor equipment) and uploads invoices & photos to IPFS.',
    smartContractFunction: 'submitMilestoneEvidence(campaignId, milestoneId, evidenceCID)',
    whyItMatters: 'Stores heavy invoices, lab reports, and GPS photos off-chain immutably via IPFS CID hash without gas bloat.',
  },
  {
    id: 'multisig',
    name: '5. Multi-Sig Quorum',
    layer: 'ON-CHAIN',
    icon: Users,
    summary: 'Authorized NGO trustees review IPFS evidence and sign approvals on-chain (e.g., 2 of 3 required).',
    smartContractFunction: 'approveRelease(uint256 requestId) [Signer Check]',
    whyItMatters: 'No single corrupt executive can withdraw money. Requires consensus among independent auditors and trustees.',
  },
  {
    id: 'release',
    name: '6. Escrow Disbursement',
    layer: 'ON-CHAIN',
    icon: CheckCircle2,
    summary: 'Once quorum is satisfied, smart contract transfers the allocated milestone amount to NGO treasury.',
    smartContractFunction: 'ngo.wallet.call{value: request.amount}("")',
    whyItMatters: 'Execution is non-custodial and automatic. Code enforces the rules, not human discretion.',
  },
  {
    id: 'beneficiary',
    name: '7. Beneficiary Impact',
    layer: 'OFF-CHAIN',
    icon: HeartHandshake,
    summary: 'Beneficiaries receive water filtration, tablets, or tree plantations with end-to-end traceability.',
    smartContractFunction: 'Verified via post-release IPFS audit logs & receipts',
    whyItMatters: 'Donors trace their exact token flow from their wallet directly to verified ground reality.',
  },
];

export const FundFlowDiagram: React.FC = () => {
  const [selectedStage, setSelectedStage] = useState<Stage>(STAGES[2]);

  return (
    <div className="w-full bg-slate-900/90 rounded-2xl border border-slate-800 p-6 shadow-xl">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 border-b border-slate-800">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
            Interactive Fund Flow Engine
          </span>
          <h3 className="text-lg font-bold text-slate-100 mt-0.5">
            How Your Donation Moves (Click Any Stage)
          </h3>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 font-mono">
            ON-CHAIN
          </span>
          <span className="px-2 py-0.5 rounded bg-cyan-950/60 border border-cyan-500/30 text-cyan-400 font-mono">
            IPFS STORAGE
          </span>
          <span className="px-2 py-0.5 rounded bg-amber-950/60 border border-amber-500/30 text-amber-400 font-mono">
            OFF-CHAIN APP
          </span>
        </div>
      </div>

      {/* Horizontal Stage Stepper */}
      <div className="py-6 overflow-x-auto">
        <div className="flex items-center min-w-[760px] justify-between relative gap-2">
          {STAGES.map((stage, idx) => {
            const isSelected = selectedStage.id === stage.id;
            const Icon = stage.icon;

            const layerColor =
              stage.layer === 'ON-CHAIN'
                ? 'border-emerald-500/40 text-emerald-400 bg-emerald-950/30'
                : stage.layer === 'IPFS'
                ? 'border-cyan-500/40 text-cyan-400 bg-cyan-950/30'
                : 'border-amber-500/40 text-amber-400 bg-amber-950/30';

            return (
              <React.Fragment key={stage.id}>
                <button
                  onClick={() => setSelectedStage(stage)}
                  className={`flex flex-col items-center group p-2.5 rounded-xl border transition-all text-center flex-1 max-w-[120px] ${
                    isSelected
                      ? 'bg-slate-800/90 border-emerald-400 shadow-lg shadow-emerald-500/10 scale-105 ring-1 ring-emerald-400'
                      : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900/60'
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center mb-1.5 border transition ${
                      isSelected ? layerColor : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="text-xs font-semibold text-slate-200 line-clamp-1 leading-tight">
                    {stage.name.replace(/^\d+\.\s*/, '')}
                  </span>
                  <span
                    className={`text-[9px] font-mono px-1 py-0.2 rounded mt-1 ${
                      stage.layer === 'ON-CHAIN'
                        ? 'text-emerald-400'
                        : stage.layer === 'IPFS'
                        ? 'text-cyan-400'
                        : 'text-amber-400'
                    }`}
                  >
                    {stage.layer}
                  </span>
                </button>

                {idx < STAGES.length - 1 && (
                  <ArrowRight className="w-4 h-4 text-slate-600 flex-shrink-0" />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Selected Stage Detail Inspector */}
      <div className="mt-4 p-4 rounded-xl bg-slate-950/80 border border-slate-800/80 text-slate-300">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <span className="font-bold text-slate-100 text-base">{selectedStage.name}</span>
            <span
              className={`text-xs px-2 py-0.5 rounded font-mono font-medium ${
                selectedStage.layer === 'ON-CHAIN'
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30'
                  : selectedStage.layer === 'IPFS'
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/30'
              }`}
            >
              {selectedStage.layer}
            </span>
          </div>
          <div className="text-xs text-slate-400 flex items-center gap-1 font-mono">
            <Info className="w-3.5 h-3.5 text-slate-400" />
            Blockchain Architecture Step
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3 text-xs">
          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Workflow Description
            </span>
            <p className="text-slate-300 leading-relaxed">{selectedStage.summary}</p>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Smart Contract / Protocol Call
            </span>
            <code className="text-emerald-300 font-mono text-[11px] bg-slate-900 px-2 py-1 rounded block border border-slate-800">
              {selectedStage.smartContractFunction}
            </code>
          </div>

          <div>
            <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block mb-1">
              Security & Transparency Advantage
            </span>
            <p className="text-slate-300 leading-relaxed">{selectedStage.whyItMatters}</p>
          </div>
        </div>
      </div>
    </div>
  );
};
