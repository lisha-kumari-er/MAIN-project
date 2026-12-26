import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  X,
  Wallet,
  ShieldCheck,
  CheckCircle2,
  ExternalLink,
  ArrowRight,
  Lock,
  Fuel,
  Coins,
} from 'lucide-react';
import { Campaign } from '../../types';
import { useWeb3 } from '../../context/Web3Context';
import { useApp } from '../../context/AppContext';

interface DonationModalProps {
  campaign: Campaign | null;
  isOpen: boolean;
  onClose: () => void;
}

export const DonationModal: React.FC<DonationModalProps> = ({ campaign, isOpen, onClose }) => {
  const { account, currentPersona, networkName, isDemoMode } = useWeb3();
  const { donate, setActivePage, setSelectedTxHash } = useApp();

  const [amount, setAmount] = useState<string>('0.5');
  const [donorName, setDonorName] = useState<string>(currentPersona.name);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmedTx, setConfirmedTx] = useState<{
    txHash: string;
    blockNumber: number;
    amount: number;
    timestamp: string;
  } | null>(null);

  if (!isOpen || !campaign) return null;

  const quickAmounts = ['0.1', '0.5', '1.0', '2.0'];
  const estimatedGas = '0.0008 MATIC (42,190 gas)';

  const handleDonate = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) return;

    setIsSubmitting(true);
    const result = await donate(campaign.id, numAmount, donorName);
    setIsSubmitting(false);

    if (result.success && result.txHash) {
      // Trigger festive celebration confetti
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#10b981', '#14b8a6', '#06b6d4', '#6366f1'],
        });
      } catch (err) {}

      setConfirmedTx({
        txHash: result.txHash,
        blockNumber: 4840000 + Math.floor(Math.random() * 200),
        amount: numAmount,
        timestamp: new Date().toISOString(),
      });
    }
  };

  const handleClose = () => {
    setConfirmedTx(null);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden text-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
              <Coins className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-sm">
                {confirmedTx ? 'Donation Confirmed on Ledger' : 'Donate to Smart Contract Escrow'}
              </h3>
              <p className="text-[11px] text-slate-400">
                {confirmedTx ? 'Transaction immutably recorded' : 'Non-custodial milestone-locked donation'}
              </p>
            </div>
          </div>
          <button
            onClick={handleClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Confirmation Screen */}
        {confirmedTx ? (
          <div className="p-6 space-y-5 animate-in zoom-in-95">
            <div className="flex flex-col items-center text-center p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30">
              <div className="w-12 h-12 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center mb-2">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="font-bold text-emerald-400 text-lg">Donation Successful!</h4>
              <p className="text-xs text-slate-300 mt-1 max-w-sm">
                Your <strong className="text-white">{confirmedTx.amount} MATIC</strong> has been locked in the smart contract escrow. Funds will ONLY be disbursed when milestones are approved via multi-signature consensus.
              </p>
            </div>

            {/* Receipt Table */}
            <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-xs font-mono">
              <div className="flex justify-between py-1 border-b border-slate-850">
                <span className="text-slate-500">Amount:</span>
                <span className="text-emerald-400 font-bold">{confirmedTx.amount} MATIC</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-850">
                <span className="text-slate-500">NGO:</span>
                <span className="text-slate-200 truncate max-w-[240px]">{campaign.ngoName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-850">
                <span className="text-slate-500">Campaign:</span>
                <span className="text-slate-200 truncate max-w-[240px]">{campaign.title}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-850">
                <span className="text-slate-500">Transaction Hash:</span>
                <span className="text-emerald-300 truncate max-w-[200px]">{confirmedTx.txHash}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-850">
                <span className="text-slate-500">Block Number:</span>
                <span className="text-slate-200">{confirmedTx.blockNumber}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-850">
                <span className="text-slate-500">Network:</span>
                <span className="text-slate-200">{networkName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-850">
                <span className="text-slate-500">Timestamp:</span>
                <span className="text-slate-200">{new Date(confirmedTx.timestamp).toLocaleString()}</span>
              </div>
              <div className="flex justify-between py-1">
                <span className="text-slate-500">Blockchain Status:</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Confirmed (Escrow Locked)
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  setSelectedTxHash(confirmedTx.txHash);
                  setActivePage('explorer');
                  handleClose();
                }}
                className="flex-1 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition border border-slate-700"
              >
                <span>View on Blockchain Explorer</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  setActivePage('donor-dashboard');
                  handleClose();
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition shadow"
              >
                <span>Track in My Dashboard</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        ) : (
          /* Form Input Screen */
          <form onSubmit={handleDonate} className="p-6 space-y-4">
            {/* Target Campaign Summary */}
            <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800 text-xs">
              <div className="text-slate-400 text-[11px]">Supporting Project:</div>
              <div className="font-bold text-slate-100 text-sm mt-0.5">{campaign.title}</div>
              <div className="text-emerald-400 text-xs mt-0.5">By {campaign.ngoName}</div>
            </div>

            {/* Donor Wallet info */}
            <div className="p-3 rounded-xl bg-slate-950/50 border border-slate-800 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wallet className="w-4 h-4 text-emerald-400" />
                <div>
                  <span className="text-slate-400 block text-[10px]">Connected Wallet</span>
                  <span className="font-mono text-slate-200 text-xs">
                    {account ? `${account.slice(0, 8)}...${account.slice(-6)}` : currentPersona.address}
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 font-mono text-[11px]">
                {currentPersona.balance}
              </span>
            </div>

            {/* Amount Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                Donation Amount (Testnet MATIC)
              </label>
              <div className="relative">
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={amount}
                  onChange={e => setAmount(e.target.value)}
                  placeholder="0.5"
                  required
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-slate-100 text-sm font-mono focus:outline-none focus:border-emerald-500 transition"
                />
                <span className="absolute right-3 top-2.5 text-xs text-slate-400 font-mono">MATIC</span>
              </div>

              {/* Quick Pickers */}
              <div className="flex gap-2 mt-2">
                {quickAmounts.map(val => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setAmount(val)}
                    className={`flex-1 py-1 rounded-lg text-xs font-mono transition border ${
                      amount === val
                        ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300 font-semibold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
                    }`}
                  >
                    {val} MATIC
                  </button>
                ))}
              </div>
            </div>

            {/* Donor Display Name (Optional) */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-1">
                Donor Name / Alias (Stored Off-Chain in Database)
              </label>
              <input
                type="text"
                value={donorName}
                onChange={e => setDonorName(e.target.value)}
                placeholder="e.g. Ananya Sharma or Anonymous"
                className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-slate-200 text-xs focus:outline-none focus:border-emerald-500"
              />
            </div>

            {/* Smart Contract Escrow Guarantee Box */}
            <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-xs space-y-1.5">
              <div className="flex items-center gap-1.5 text-emerald-400 font-semibold">
                <Lock className="w-3.5 h-3.5" />
                <span>Smart Contract Escrow Guarantee</span>
              </div>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                Your donation will be deposited directly into contract <code className="text-emerald-300 font-mono">0x9480...8B67</code>. The NGO cannot withdraw funds until milestone evidence is pinned to IPFS and signed off by <strong>{campaign.milestones.length > 0 ? '2 of 3 authorized trustees' : 'multi-sig signers'}</strong>.
              </p>
              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-emerald-500/20">
                <span className="flex items-center gap-1">
                  <Fuel className="w-3 h-3 text-amber-400" /> Est. Gas: {estimatedGas}
                </span>
                <span>Network: {networkName}</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isSubmitting || !amount || parseFloat(amount) <= 0}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-sm shadow-lg shadow-emerald-900/30 transition disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin"></div>
                  <span>Transacting with Blockchain...</span>
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" />
                  <span>Confirm Donation ({amount || '0'} MATIC)</span>
                </>
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
