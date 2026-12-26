import React, { useState, useMemo } from 'react';
import {
  Search,
  ExternalLink,
  ShieldCheck,
  CheckCircle2,
  Clock,
  HardDrive,
  Copy,
  Check,
  Layers,
  ArrowRight,
  Filter,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useWeb3 } from '../../context/Web3Context';
import { BlockchainTx } from '../../types';

export const BlockchainExplorerPage: React.FC = () => {
  const { blockchainTransactions, selectedTxHash, setSelectedTxHash, setSelectedIpfsDoc, ipfsDocuments } = useApp();
  const { networkName } = useWeb3();

  const [searchQuery, setSearchQuery] = useState('');
  const [copiedHash, setCopiedHash] = useState<string | null>(null);
  const [selectedEventType, setSelectedEventType] = useState('All');

  const filteredTxs = useMemo(() => {
    return blockchainTransactions.filter(tx => {
      const q = searchQuery.toLowerCase();
      const matchesQuery =
        !searchQuery ||
        tx.txHash.toLowerCase().includes(q) ||
        tx.from.toLowerCase().includes(q) ||
        tx.to.toLowerCase().includes(q) ||
        tx.blockNumber.toString().includes(q);

      const matchesType =
        selectedEventType === 'All' || tx.eventType === selectedEventType;

      return matchesQuery && matchesType;
    });
  }, [blockchainTransactions, searchQuery, selectedEventType]);

  const activeTx: BlockchainTx | undefined = useMemo(() => {
    if (selectedTxHash) {
      return blockchainTransactions.find(t => t.txHash.toLowerCase() === selectedTxHash.toLowerCase());
    }
    return filteredTxs[0];
  }, [selectedTxHash, blockchainTransactions, filteredTxs]);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedHash(text);
    setTimeout(() => setCopiedHash(null), 2000);
  };

  const eventTypes = ['All', 'DonationReceived', 'FundsReleased', 'ReleaseApproved', 'EvidenceSubmitted', 'ReleaseRequested', 'CampaignCreated'];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
            Decentralized Audit Infrastructure
          </span>
          <h1 className="text-3xl font-bold text-slate-100 mt-1">
            Blockchain Ledger Explorer
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Query real-time smart contract events emitted by <code className="text-emerald-300 font-mono">DonationEscrow.sol</code>. Verify every state transition on-chain.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Target Network: <strong className="text-slate-200">{networkName}</strong></span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search by Tx Hash (0x...), Wallet Address, or Block Number..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs font-mono focus:outline-none focus:border-emerald-500 transition"
          />
        </div>

        {/* Event Type Filter */}
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto">
          {eventTypes.map(evt => (
            <button
              key={evt}
              onClick={() => setSelectedEventType(evt)}
              className={`px-3 py-2 rounded-xl text-xs font-mono font-medium transition whitespace-nowrap ${
                selectedEventType === evt
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              {evt}
            </button>
          ))}
        </div>
      </div>

      {/* Transaction Details Inspector (if activeTx selected) */}
      {activeTx && (
        <div className="p-6 rounded-2xl bg-slate-900/95 border border-emerald-500/40 shadow-2xl space-y-4 animate-in fade-in">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                ✓
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-100 flex items-center gap-2">
                  <span>Transaction Overview</span>
                  <span className="px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-400 text-[10px] font-mono border border-emerald-500/30">
                    {activeTx.eventType}
                  </span>
                </h3>
              </div>
            </div>

            <a
              href={`https://amoy.polygonscan.com/tx/${activeTx.txHash}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 text-xs text-emerald-400 hover:text-emerald-300 font-mono underline"
            >
              <span>Verify on Polygonscan Testnet</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase block">Transaction Hash</span>
              <div className="flex items-center justify-between gap-2">
                <span className="text-emerald-300 truncate">{activeTx.txHash}</span>
                <button
                  onClick={() => copyToClipboard(activeTx.txHash)}
                  className="text-slate-400 hover:text-white"
                >
                  {copiedHash === activeTx.txHash ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase block">Block & Timestamp</span>
              <div className="flex justify-between text-slate-200">
                <span>Block #{activeTx.blockNumber}</span>
                <span className="text-slate-400">{new Date(activeTx.timestamp).toLocaleString()}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase block">Sender (From)</span>
              <span className="text-slate-300 truncate block">{activeTx.from}</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase block">Contract (To)</span>
              <span className="text-emerald-400 truncate block">{activeTx.to}</span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase block">Value Transferred</span>
              <span className="text-emerald-400 font-bold text-sm">
                {activeTx.value} MATIC
              </span>
            </div>

            <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 space-y-1">
              <span className="text-[10px] text-slate-500 uppercase block">Gas & State Result</span>
              <div className="flex justify-between text-slate-300">
                <span>Gas: {(activeTx.gasUsed || 48210).toLocaleString()}</span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  Status: Success
                </span>
              </div>
            </div>
          </div>

          {/* Decoded Event Parameters */}
          {activeTx.details && (
            <div className="p-3 rounded-xl bg-slate-950/90 border border-slate-800 text-xs font-mono">
              <span className="text-[10px] uppercase text-slate-400 block mb-1 font-semibold">
                Decoded On-Chain Event Parameters
              </span>
              <pre className="text-emerald-300 text-[11px] overflow-x-auto whitespace-pre-wrap">
                {JSON.stringify(activeTx.details, null, 2)}
              </pre>
            </div>
          )}
        </div>
      )}

      {/* Transactions Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/90 overflow-hidden shadow-xl">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-400" />
            <span className="font-bold text-slate-200 text-xs uppercase font-mono">
              All Indexed Smart Contract Events ({filteredTxs.length})
            </span>
          </div>
          <span className="text-[11px] text-slate-500 font-mono">Live Sync: Active</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 text-[11px] bg-slate-950/40">
                <th className="py-3 px-4">Event</th>
                <th className="py-3 px-4">Tx Hash</th>
                <th className="py-3 px-4">Block</th>
                <th className="py-3 px-4">From</th>
                <th className="py-3 px-4">Value</th>
                <th className="py-3 px-4">Gas</th>
                <th className="py-3 px-4">Time</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              {filteredTxs.map(tx => {
                const isSelected = activeTx?.txHash === tx.txHash;

                return (
                  <tr
                    key={tx.id}
                    onClick={() => setSelectedTxHash(tx.txHash)}
                    className={`cursor-pointer transition ${
                      isSelected ? 'bg-emerald-950/20' : 'hover:bg-slate-850/50'
                    }`}
                  >
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-[10px] font-semibold">
                        {tx.eventType}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-slate-300 truncate max-w-[130px]">
                      {tx.txHash}
                    </td>
                    <td className="py-3 px-4 text-slate-400">{tx.blockNumber}</td>
                    <td className="py-3 px-4 text-slate-400 truncate max-w-[110px]">
                      {tx.from}
                    </td>
                    <td className="py-3 px-4 font-semibold text-emerald-400">
                      {tx.value > 0 ? `${tx.value} MATIC` : '0 MATIC'}
                    </td>
                    <td className="py-3 px-4 text-slate-500">{(tx.gasUsed || 48210).toLocaleString()}</td>
                    <td className="py-3 px-4 text-slate-400">
                      {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedTxHash(tx.txHash);
                        }}
                        className="text-emerald-400 hover:text-emerald-300 font-semibold underline text-[11px]"
                      >
                        Inspect
                      </button>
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
