import React from 'react';
import {
  BookOpen,
  Code2,
  FileCode,
  HardDrive,
  Database,
  Lock,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
  Terminal,
  Cpu,
  Coins,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';

export const AboutArchitecturePage: React.FC = () => {
  const vivaQuestions = [
    {
      q: '1. Why not store all donor receipts and PDF invoices directly on the blockchain?',
      a: 'Storing large files directly on an EVM blockchain is cost-prohibitive. Storing a 3 MB PDF file on Ethereum costs ~$4,500 in gas fees (at 20 Gwei). Even on Polygon, storing megabytes of raw data causes state bloat for full nodes. By computing a cryptographic SHA-256 hash and IPFS Content Identifier (CID) and saving only the 46-character CID string on-chain, we preserve 100% tamper-evident integrity for less than $0.001 in gas.',
    },
    {
      q: '2. How does milestone-based escrow protect against NGO fund misappropriation?',
      a: 'In traditional donations, 100% of the funds are transferred upfront to the NGO bank account. If the organization misuses the capital or halts the project, donors have zero recourse. In our smart contract escrow, funds remain locked inside DonationEscrow.sol and can only be withdrawn in phased tranches after valid IPFS proof is uploaded and audited by multi-signature trustees.',
    },
    {
      q: '3. What is the multi-signature approval mechanism and why 2-of-3 quorum?',
      a: 'A multi-sig mechanism requires multiple independent cryptographic private keys to authorize a sensitive state transition. In our project, an NGO cannot unilaterally withdraw funds. At least 2 out of 3 authorized trustees (e.g. Chief Auditor, Board Trustee, Community Representative) must individually call approveRelease() on-chain. Once currentApprovals >= requiredApprovals, the smart contract automatically executes the transfer to the NGO treasury.',
    },
    {
      q: '4. How is Reentrancy Attack prevented in the smart contract?',
      a: 'The contract implements OpenZeppelin\'s ReentrancyGuard using the nonReentrant modifier and strictly adheres to the Checks-Effects-Interactions pattern. Before funds are transferred to the recipient via address.call{value: amount}(""), the request status is marked as executed and balances are zeroed out, preventing malicious recursive fallback calls.',
    },
    {
      q: '5. What is the purpose of the off-chain database (Supabase / Postgres)?',
      a: 'Blockchains are slow and expensive for text search, filtering, and rich user profiles. The off-chain layer caches event logs emitted by the smart contract, facilitates instant UI queries, handles donor email notifications, and manages rich metadata without compromising the on-chain single source of financial truth.',
    },
    {
      q: '6. Why use Polygon Amoy testnet instead of Ethereum Sepolia or Mainnet?',
      a: 'Polygon Amoy provides sub-2-second block finality and negligible transaction costs (~$0.0001 per tx) while retaining EVM compatibility and proof-of-stake security. This allows micro-donations (e.g. 0.1 MATIC) without the transaction fee exceeding the donation amount.',
    },
  ];

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-12">
      {/* Header */}
      <div className="border-b border-slate-800 pb-6 text-center sm:text-left">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-emerald-400 text-xs font-mono mb-3">
          <BookOpen className="w-3.5 h-3.5" />
          Engineering Scholar Architecture & Project Report
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-100 tracking-tight">
          System Design, Smart Contracts & College Viva Guide
        </h1>
        <p className="text-xs sm:text-sm text-slate-400 mt-2 max-w-3xl leading-relaxed">
          Comprehensive documentation created for academic presentation, peer review, and technical defense. Outlining the mathematical, cryptographic, and software engineering principles behind the platform.
        </p>
      </div>

      {/* 3-Tier Layering Comparison Table */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-bold text-slate-100">1. Strict 3-Tier Layering Specification</h2>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/90 shadow-xl">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 bg-slate-950/50">
                <th className="py-3 px-4">Layer</th>
                <th className="py-3 px-4">Technology Stack</th>
                <th className="py-3 px-4">Responsibilities</th>
                <th className="py-3 px-4">Immutability Guarantee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-850">
              <tr>
                <td className="py-3 px-4 font-bold text-emerald-400">1. On-Chain</td>
                <td className="py-3 px-4 text-slate-300">Solidity, Polygon Amoy, EVM</td>
                <td className="py-3 px-4 text-slate-400">Escrow vault, donation events, multi-sig consensus, fund transfers</td>
                <td className="py-3 px-4 text-emerald-400 font-semibold">100% Cryptographic Ledger</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-cyan-400">2. IPFS Storage</td>
                <td className="py-3 px-4 text-slate-300">IPFS CIDv1, Pinata Gateway</td>
                <td className="py-3 px-4 text-slate-400">Tax invoices, geotagged site photos, lab assays, FCRA certificates</td>
                <td className="py-3 px-4 text-cyan-400 font-semibold">Content-Addressed (Tamper-Proof)</td>
              </tr>
              <tr>
                <td className="py-3 px-4 font-bold text-amber-400">3. Off-Chain</td>
                <td className="py-3 px-4 text-slate-300">Express, Supabase/PostgreSQL</td>
                <td className="py-3 px-4 text-slate-400">Fast UI caching, search indexing, user profiles, notifications</td>
                <td className="py-3 px-4 text-slate-400">Relational DB with Event Sync</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Smart Contract Deep Dive */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <FileCode className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-bold text-slate-100">2. Smart Contract (DonationEscrow.sol) Architecture</h2>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4 text-xs font-mono text-slate-300">
          <div className="flex justify-between items-center pb-3 border-b border-slate-800">
            <span className="text-slate-400">Contract Interface Overview</span>
            <code className="text-emerald-300">contracts/DonationEscrow.sol</code>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-850 space-y-2">
              <span className="text-emerald-400 font-bold block">Key State Functions:</span>
              <ul className="space-y-1.5 text-slate-400">
                <li>• <code className="text-slate-200">donate(uint256 campaignId)</code>: Locks funds into campaign escrow.</li>
                <li>• <code className="text-slate-200">submitMilestoneEvidence(...)</code>: Pins IPFS CID to milestone record.</li>
                <li>• <code className="text-slate-200">requestMilestoneRelease(...)</code>: Initiates multi-sig ballot.</li>
                <li>• <code className="text-slate-200">approveRelease(uint256 reqId)</code>: Trustee signs; releases on quorum.</li>
                <li>• <code className="text-slate-200">emergencyRefund(campaignId)</code>: Returns funds if fraud detected.</li>
              </ul>
            </div>

            <div className="p-4 rounded-xl bg-slate-950 border border-slate-850 space-y-2">
              <span className="text-cyan-400 font-bold block">Indexed EVM Events:</span>
              <ul className="space-y-1.5 text-slate-400">
                <li>• <code className="text-slate-200">DonationReceived(campaignId, donor, amount)</code></li>
                <li>• <code className="text-slate-200">EvidenceSubmitted(campaignId, milestoneId, cid)</code></li>
                <li>• <code className="text-slate-200">ReleaseRequested(requestId, campaignId, amount)</code></li>
                <li>• <code className="text-slate-200">ReleaseApproved(requestId, signer, approvals)</code></li>
                <li>• <code className="text-slate-200">FundsReleased(requestId, campaignId, ngoWallet)</code></li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Gas Cost vs IPFS Feasibility Study */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Coins className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-bold text-slate-100">3. Gas Cost Feasibility Analysis (Storage Comparison)</h2>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 text-xs">
          <p className="text-slate-300 leading-relaxed mb-4">
            A key engineering design choice of this project was determining where audit evidence should reside. Below is the mathematical comparison based on a standard 3 MB vendor tax invoice PDF:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-mono text-center">
            <div className="p-4 rounded-xl bg-rose-950/20 border border-rose-500/30">
              <span className="text-slate-400 text-[10px] block">Raw Storage on Ethereum</span>
              <span className="text-xl font-bold text-rose-400 block mt-1">~$4,500</span>
              <span className="text-[10px] text-slate-500 block mt-1">640,000 gas units per MB</span>
            </div>

            <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30">
              <span className="text-slate-400 text-[10px] block">Raw Storage on Polygon</span>
              <span className="text-xl font-bold text-amber-400 block mt-1">~$15.00</span>
              <span className="text-[10px] text-slate-500 block mt-1">Causes node state bloat</span>
            </div>

            <div className="p-4 rounded-xl bg-emerald-950/20 border border-emerald-500/30">
              <span className="text-slate-400 text-[10px] block">IPFS CID Hash on Polygon</span>
              <span className="text-xl font-bold text-emerald-400 block mt-1">&lt; $0.001</span>
              <span className="text-[10px] text-emerald-400 block mt-1">100% Immutable & Scalable</span>
            </div>
          </div>
        </div>
      </section>

      {/* College Viva / Oral Exam Q&A */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-bold text-slate-100">4. College Viva / Technical Defense Q&A</h2>
        </div>

        <div className="space-y-3">
          {vivaQuestions.map((item, idx) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-2 text-xs"
            >
              <h3 className="font-bold text-slate-100 text-sm text-emerald-400">{item.q}</h3>
              <p className="text-slate-300 leading-relaxed font-sans">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Local VS Code Setup Guide */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <Terminal className="w-5 h-5 text-emerald-400" />
          <h2 className="text-xl font-bold text-slate-100">5. How to Run & Verify in VS Code</h2>
        </div>

        <div className="p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4 text-xs font-mono">
          <p className="text-slate-300 font-sans">
            Follow these simple steps to run this project in Visual Studio Code:
          </p>

          <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-emerald-300 space-y-1">
            <div># 1. Install project dependencies</div>
            <div>npm install</div>
            <div className="pt-2"># 2. Launch the full-stack server (Vite + Express on port 3000)</div>
            <div>npm run dev</div>
            <div className="pt-2"># 3. Open in your browser</div>
            <div>http://localhost:3000</div>
          </div>

          <p className="text-slate-400 text-[11px] font-sans">
            Smart contract artifacts and ABIs are pre-compiled and located in <code className="text-emerald-300">src/contracts/contractABI.ts</code>. The live deployed contract on Polygon Amoy is at address <code className="text-emerald-300">0x9480C23351221f7B94B871842880c1F5A1188B67</code>.
          </p>
        </div>
      </section>
    </div>
  );
};
