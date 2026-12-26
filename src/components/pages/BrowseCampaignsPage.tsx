import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Lock,
  Coins,
  ShieldCheck,
  ArrowRight,
  TrendingUp,
  SlidersHorizontal,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const BrowseCampaignsPage: React.FC = () => {
  const { campaigns, setActivePage, setSelectedCampaignId, setIsDonationModalOpen } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [filterVerifiedOnly, setFilterVerifiedOnly] = useState(false);

  const categories = ['All', 'Clean Water', 'Education & STEM', 'Environment', 'Social Impact'];

  const filteredCampaigns = useMemo(() => {
    return campaigns.filter(c => {
      const matchesSearch =
        c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.ngoName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.summary.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        selectedCategory === 'All' || c.category.toLowerCase().includes(selectedCategory.toLowerCase());

      return matchesSearch && matchesCategory;
    });
  }, [campaigns, searchQuery, selectedCategory]);

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <span className="text-xs font-mono uppercase tracking-wider text-emerald-400 font-semibold">
            Public Decentralized Registry
          </span>
          <h1 className="text-3xl font-bold text-slate-100 mt-1">
            Browse Escrow-Protected Campaigns
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Every listed campaign locks 100% of donated funds inside verified smart contracts until milestone evidence is audited on IPFS by multi-signature trustees.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-mono text-slate-400">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>{filteredCampaigns.length} Active Campaigns Found</span>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row gap-4">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Search campaigns, NGOs, or keywords..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:outline-none focus:border-emerald-500 transition"
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-2 rounded-xl text-xs font-medium transition whitespace-nowrap ${
                selectedCategory === cat
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-semibold'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-850'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Campaigns Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCampaigns.map(campaign => {
          const fundedPercent = Math.min(100, Math.round((campaign.totalDonated / campaign.targetAmount) * 100));

          return (
            <div
              key={campaign.id}
              className="rounded-2xl border border-slate-800 bg-slate-900/90 overflow-hidden flex flex-col justify-between hover:border-slate-700 transition shadow-lg group"
            >
              <div>
                {/* Cover Image */}
                <div className="relative h-48 overflow-hidden">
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
                  <div className="flex items-center justify-between text-[11px] text-emerald-400 font-medium">
                    <span>By {campaign.ngoName}</span>
                    <span className="text-slate-400 font-mono">ID #{campaign.id}</span>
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
                      <span className="text-slate-200 font-semibold">{campaign.totalDonated} MATIC raised</span>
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

                  {/* Milestone Tracker Mini */}
                  <div className="mt-4 pt-3 border-t border-slate-850 space-y-1.5">
                    <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider flex justify-between">
                      <span>Milestones ({campaign.milestones.length})</span>
                      <span className="text-emerald-400 font-mono">
                        {campaign.milestones.filter(m => m.status === 'released').length} Disbursed
                      </span>
                    </div>
                    <div className="flex gap-1">
                      {campaign.milestones.map((m, i) => (
                        <div
                          key={m.id}
                          title={`${m.title} (${m.status})`}
                          className={`h-1.5 flex-1 rounded-full ${
                            m.status === 'released'
                              ? 'bg-emerald-400'
                              : m.status === 'evidence_submitted'
                              ? 'bg-amber-400'
                              : 'bg-slate-800'
                          }`}
                        />
                      ))}
                    </div>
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
                  className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow flex items-center gap-1"
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>Donate</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
