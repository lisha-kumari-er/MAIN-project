# Blockchain-Based Donation Transaction Tracking
> **College Engineering Capstone & Live Web3 Demonstration**  
> Transparent Donations • Milestone-Based Escrow • IPFS Proof Verification • Multi-Signature NGO Approvals

---

## System Architecture

The application is structured into **three distinct layers**, strictly respecting trust boundaries:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│ 1. ON-CHAIN (Polygon Amoy / Ethereum Sepolia)                                │
│    • Donation Ledger & Escrow Balances                                      │
│    • Milestone Tracking & Fund Lock Locks                                    │
│    • Multi-Signature Cryptographic Approvals (2-of-3 threshold)             │
│    • IPFS Content Identifiers (CIDs) & Transaction Hashes                   │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
┌──────────────────────────────────────┴──────────────────────────────────────┐
│ 2. IPFS DECENTRALIZED STORAGE (Pinata / IPFS Gateway)                       │
│    • Invoices, Receipts, and Field Work Photos                              │
│    • Project Completion Reports & Beneficiary Signed Confirmations           │
│    • NGO Legal Registration & 80G/Tax Exemption Documents                   │
└──────────────────────────────────────┬──────────────────────────────────────┘
                                       │
┌──────────────────────────────────────┴──────────────────────────────────────┐
│ 3. OFF-CHAIN BACKEND & DATABASE (Node.js Express + Supabase PostgreSQL)     │
│    • Real-time Indexer for On-Chain Events                                  │
│    • Fast Search, Filtering, and Public Transparency Analytics             │
│    • User Profiles, NGO Verification Workflow, and Notification Engine      │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## How to Run in VS Code

### Prerequisites
- **Node.js**: v18 or v20+
- **VS Code** with Solidity extension (e.g. Juan Blanco's `solidity`)
- **MetaMask Browser Extension** (optional for Live Testnet, or use the built-in **Interactive Demo Mode**)

### 1. Installation
```bash
npm install
```

### 2. Start Development Server (Vite + Express Backend)
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Smart Contract Deployment

The Solidity contract is located at `contracts/DonationEscrow.sol`.

### Option A: Deploy via Remix IDE (Easiest for Viva Demo)
1. Open [Remix IDE](https://remix.ethereum.org/).
2. Copy the code from `contracts/DonationEscrow.sol`.
3. Select Solidity compiler `0.8.20`.
4. In "Deploy & Run Transactions":
   - Select **Environment**: "Injected Provider - MetaMask"
   - Make sure MetaMask is on **Polygon Amoy Testnet** or **Sepolia**
   - Click **Deploy**
5. Copy the deployed contract address and set it in your `.env` file:
   ```env
   CONTRACT_ADDRESS="0xYourDeployedAddress..."
   ```

### Option B: Deploy via Hardhat
```bash
npx hardhat run scripts/deploy.js --network amoy
```

---

## User Roles & Demonstration Flow

| Role | Wallet Persona | Capabilities |
|------|----------------|--------------|
| **Donor** | `0x71C8...3E10` | Connect MetaMask, browse campaigns, donate to smart contract escrow, track milestones, view IPFS receipts |
| **NGO Admin** | `0x89A2...4B19` | Create campaigns, set milestone funding targets, submit IPFS completion evidence, request fund releases |
| **NGO Signer** | `0x42B1...69C4` / `0x91C7...8821` | Review pending release requests, audit IPFS invoices, sign approvals with wallet (2/3 multi-sig required) |
| **Auditor / Public** | Any visitor | View global transparency charts, audit on-chain ledger, inspect transaction hashes on block explorer |
| **Platform Admin** | `0x00A1...E99F` | Review and verify registered NGOs before their campaigns become visible to the public |
