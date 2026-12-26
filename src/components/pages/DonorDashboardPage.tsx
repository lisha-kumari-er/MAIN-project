import React, { useState } from 'react';
import {
  Wallet,
  Coins,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  Download,
  FileText,
  Lock,
  ArrowUpRight,
  HardDrive,
  Heart,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useWeb3 } from '../../context/Web3Context';

export const DonorDashboardPage: React.FC = () => {
  const { donations, campaigns, setActivePage, setSelectedCampaignId, setSelectedTxHash, setIsDonationModalOpen } = useApp();
  const { account, currentPersona } = useWeb3();

  const [filterMineOnly, setFilterMineOnly] = useState(false);

  // Donations by this wallet or persona
  const userDonations = filterMineOnly
    ? donations.filter(d => d.donorWallet.toLowerCase() === (account || currentPersona.address).toLowerCase())
    : donations;

  const totalUserDonated = userDonations.reduce((acc, curr) => acc + curr.amount, 0);

  const generate80GReceipt = (donation: any) => {
    const text = `
============================================================
           BLOCKCHAIN DONATION RECEIPT (SECTION 80G)
============================================================
Receipt No: REC-${donation.id}-${Date.now().toString().slice(-6)}
Date: ${new Date(donation.timestamp).toLocaleDateString()}
Donor Name: ${donation.donorName}
Donor Wallet Address: ${donation.donorWallet}
------------------------------------------------------------
Beneficiary NGO: ${donation.ngoName}
Campaign Title: ${donation.campaignTitle}
Amount Donated: ${donation.amount} MATIC
Currency / Token: MATIC (Polygon Amoy Testnet)
Smart Contract Address: 0x9480C23351221f7B94B871842880c1F5A1188B67
On-Chain Transaction Hash: ${donation.txHash}
Block Confirmation Number: ${donation.blockNumber}
Escrow Verification: Smart Contract Non-Custodial Multi-Sig
Tax Exemption Eligible: 50% under Indian Income Tax Act 80G
============================================================
This receipt is cryptographically verifiable on the public blockchain ledger.
    `.trim();

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `80G_Donation_Receipt_${donation.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
            Donor Transparency Portal
          </span>
          <h1 className="text-3xl font-bold text-slate-100 mt-1">
            Welcome, {currentPersona.name}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Tracking your non-custodial milestone-locked philanthropic contributions.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              setSelectedCampaignId(1);
              setIsDonationModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow"
          >
            <Coins className="w-3.5 h-3.5" />
            <span>Make New Donation</span>
          </button>
        </div>
      </div>

      {/* Top 3 Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono">
        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>Total Donated</span>
            <Coins className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400">
            {totalUserDonated.toFixed(2)} MATIC
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-sans">
            {userDonations.length} Contributions recorded
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>Current Escrow Protection</span>
            <Lock className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold text-cyan-400">
            100% Locked
          </div>
          <div className="text-[11px] text-slate-400 mt-1 font-sans">
            Protected by 2-of-3 multi-signature
          </div>
        </div>

        <div className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800">
          <div className="text-xs text-slate-400 mb-1 flex items-center justify-between">
            <span>Tax Exemption (80G)</span>
            <FileText className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-slate-100">
            {userDonations.length} Receipts
          </div>
          <div className="text-[11px] text-purple-400 mt-1 font-sans">
            Instant cryptographic download
          </div>
        </div>
      </div>

      {/* Real Impact Summary Card */}
      <div className="p-6 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 text-slate-200">
        <div className="flex items-center gap-2 mb-2">
          <Heart className="w-5 h-5 text-emerald-400" />
          <h3 className="font-bold text-slate-100 text-sm">Your Verified Real-World Impact</h3>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed max-w-3xl">
          Because your donations are milestone-locked, <strong>0.00 MATIC</strong> was wasted on administrative bloat. Your contributions directly funded <strong>750 Liters</strong> of clean potable water filtration in rural Maharashtra and <strong>15 digital STEM tablet kits</strong> for disadvantaged village students.
        </p>
      </div>

      {/* Donation History Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-bold text-slate-100 text-sm">
            My On-Chain Contribution Ledger
          </h3>

          <div className="flex items-center gap-2 text-xs">
            <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={filterMineOnly}
                onChange={e => setFilterMineOnly(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-emerald-500 focus:ring-emerald-500"
              />
              <span>Filter by current active wallet only</span>
            </label>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px] bg-slate-950/40">
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Campaign & NGO</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Transaction Hash</th>
                <th className="py-3 px-4">Escrow Status</th>
                <th className="py-3 px-4 text-right">Tax Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {userDonations.map(d => (
                <tr key={d.id} className="hover:bg-slate-850/50 transition">
                  <td className="py-3 px-4 text-slate-400">
                    {new Date(d.timestamp).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-slate-200">
                    <div className="font-semibold text-slate-100">{d.campaignTitle}</div>
                    <div className="text-[11px] text-emerald-400">{d.ngoName}</div>
                  </td>
                  <td className="py-3 px-4 font-bold text-emerald-400">
                    {d.amount} MATIC
                  </td>
                  <td className="py-3 px-4">
                    <button
                      onClick={() => {
                        setSelectedTxHash(d.txHash);
                        setActivePage('explorer');
                      }}
                      className="text-emerald-400 hover:text-emerald-300 underline truncate max-w-[120px] block"
                    >
                      {d.txHash}
                    </button>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-semibold flex items-center gap-1 w-fit">
                      <Lock className="w-3 h-3" />
                      Smart Escrow
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      onClick={() => generate80GReceipt(d)}
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-[11px] font-medium transition inline-flex items-center gap-1 border border-slate-700"
                    >
                      <Download className="w-3 h-3 text-emerald-400" />
                      <span>80G Receipt</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
