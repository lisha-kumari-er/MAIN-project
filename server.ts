import express, { Request, Response } from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  NGO,
  Campaign,
  Donation,
  ReleaseRequest,
  IPFSDocument,
  BlockchainTx,
  NotificationItem,
} from './src/types/index';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json({ limit: '10mb' }));

// ---------------------------------------------------------------------------
// INITIAL IN-MEMORY MOCK & PRODUCTION EVENT INDEXER STORE
// (Emulates Supabase/PostgreSQL Cache and On-Chain Event Subscriptions)
// ---------------------------------------------------------------------------

function getInitialDemoState(): {
  ngos: NGO[];
  campaigns: Campaign[];
  releaseRequests: ReleaseRequest[];
  donations: Donation[];
  ipfsDocuments: IPFSDocument[];
  blockchainTransactions: BlockchainTx[];
  notifications: NotificationItem[];
} {
  const ngos: NGO[] = [
    {
      id: 1,
      onchainId: 1,
      name: 'Asha Clean Water Mission',
      slug: 'asha-clean-water',
      registrationNumber: 'NGO-MH-2021-998201',
      description: 'Dedicated to providing solar-powered UV water purification and sanitation to remote rural habitations across Maharashtra & Karnataka.',
      category: 'Clean Water & Sanitation',
      logoUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?w=200&auto=format&fit=crop&q=80',
      websiteUrl: 'https://ashacleanwater.org',
      treasuryWallet: '0x89A23E417A20d0fB1B47833a69a0B2135c94B19A',
      verificationStatus: 'verified',
      verificationNotes: 'Verified via NGO Darpan & Section 80G Tax Exemption Certificate on file.',
      requiredApprovals: 2,
      signers: [
        { walletAddress: '0x42B1B679aE50f9686cA1e42813580556276969C4', name: 'Manasa', role: 'Board Trustee & Technical Lead', isActive: true },
        { walletAddress: '0x91C7924eA53a8c51a0C582736C5B42d174778821', name: 'Manya', role: 'Chief Financial Auditor', isActive: true },
        { walletAddress: '0x15D98e82B02cA1659972FaB124C2d385150915D9', name: 'Harshitha', role: 'Independent Community Representative', isActive: true },
      ],
      totalRaised: 3.5,
      activeCampaigns: 1,
      documents: [
        { title: '80G Tax Exemption Certificate', type: 'tax_exempt', ipfsCid: 'QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco' },
        { title: 'NGO Registration Certificate', type: 'incorporation_cert', ipfsCid: 'QmZtmD2qt8fJpq3CLDHtaGAsjP45mb4fZ1PMAfZ58GhNx3' },
      ],
    },
    {
      id: 2,
      onchainId: 2,
      name: 'Pratham Rural Education Foundation',
      slug: 'pratham-rural-education',
      registrationNumber: 'NGO-DL-2019-441209',
      description: 'Bridging the digital divide by equipping underprivileged and tribal schoolgirls with solar tablets, STEM kits, and coding bootcamps.',
      category: 'Education & STEM',
      logoUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=200&auto=format&fit=crop&q=80',
      websiteUrl: 'https://prathameducation.org',
      treasuryWallet: '0x77A122e26Bc1E1528623bca01e7492A028b1F93C',
      verificationStatus: 'verified',
      verificationNotes: 'Accredited by National Education Mission and State Tribal Affairs Council.',
      requiredApprovals: 2,
      signers: [
        { walletAddress: '0x55B23A8778C218B73b8893b8E890885141977A11', name: 'Meera Sen', role: 'Program Director', isActive: true },
        { walletAddress: '0x88A19047bBa5E41728c3127C72A0e2B313049102', name: 'Kavita Menon', role: 'Legal & Compliance Officer', isActive: true },
        { walletAddress: '0x33C14881B098877198FaB124C2d385150915B88', name: 'Rajesh Nair', role: 'External Independent Auditor', isActive: true },
      ],
      totalRaised: 4.8,
      activeCampaigns: 1,
      documents: [
        { title: 'Annual Financial Audit Report 2025-26', type: 'audit_report', ipfsCid: 'QmPZ9gcCEpqKTo6aq61g2nXGUhM49wbdukBogGhGmb3Kwp' },
      ],
    },
    {
      id: 3,
      onchainId: 3,
      name: 'Green India Agroforestry Alliance',
      slug: 'green-india-agroforestry',
      registrationNumber: 'NGO-KA-2023-882143',
      description: 'Empowering smallholder farmers with regenerative agroforestry, mangrove restoration, and community-led groundwater recharge.',
      category: 'Environment & Climate',
      logoUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=200&auto=format&fit=crop&q=80',
      websiteUrl: 'https://greenindiaagro.org',
      treasuryWallet: '0x33C84B91b8d234F90fF27A0c0F312B104A15D82F',
      verificationStatus: 'under_review',
      verificationNotes: 'Under verification review by Platform Governance Committee.',
      requiredApprovals: 2,
      signers: [
        { walletAddress: '0x22B91147aBC451109B0781747801358055627881', name: 'Kiran Rao', role: 'Forestry Specialist', isActive: true },
        { walletAddress: '0x66C899147aBC451109B0781747801358055627993', name: 'Pooja Hegde', role: 'Treasurer', isActive: true },
      ],
      totalRaised: 2.1,
      activeCampaigns: 1,
      documents: [],
    },
  ];

  const campaigns = [
    {
      id: 1,
      onchainId: 1,
      ngoId: 1,
      ngoName: 'Asha Clean Water Mission',
      title: 'Clean Water & Solar Filtration for 10 Rural Villages',
      slug: 'clean-water-solar-filtration-10-villages',
      category: 'Clean Water',
      summary: 'Setting up centralized community solar water treatment plants producing 10,000 liters/day of WHO-compliant drinking water.',
      description: 'Access to potable water remains a daily challenge for over 4,500 residents across 10 rural habitations in Marathwada. High fluoride and arsenic concentrations lead to fluorosis and gastrointestinal diseases among school children. This project implements solar-powered RO/UV plants. Funds are locked in smart contract escrow and released exclusively upon milestone verification with geotagged laboratory reports pinned on IPFS.',
      beneficiaryInfo: '4,500+ rural villagers, primary school children, and primary health centers across Beed and Jalna districts.',
      coverImageUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?w=1000&auto=format&fit=crop&q=80',
      targetAmount: 5.0, // MATIC
      totalDonated: 3.5,
      escrowBalance: 1.5,
      totalReleased: 2.0,
      donorCount: 14,
      isActive: true,
      startDate: '2026-08-01',
      milestones: [
        {
          id: 1,
          onchainIndex: 0,
          campaignId: 1,
          title: 'Hydrological Survey & Soil Testing (Completed)',
          description: 'Geological aquifer survey, water quality chemical assays, and community consent documentation.',
          requiredAmount: 2.0,
          targetDate: '2026-08-20',
          evidenceCID: 'bafybeiczsscds0ibfhq53f6v7f180ba4c5e3f4g6h7j8k9l0m1n2o3p4q5',
          evidenceTitle: 'Hydrological Survey & Aquifer Chemistry Report.pdf',
          evidenceDescription: 'Comprehensive lab report certified by State Groundwater Authority verifying fluoride levels and borehole yield.',
          evidenceSubmittedAt: '2026-08-22T10:15:00Z',
          status: 'released',
          releasedAt: '2026-08-24T14:32:10Z',
          releaseTxHash: '0x8f4d92a10b37e819ac4051bf62174826d9c7482a10b37e819ac4051bf6217482',
        },
        {
          id: 2,
          onchainIndex: 1,
          campaignId: 1,
          title: 'Solar Inverters & Stainless RO Membrane Purchase',
          description: 'Procurement of 5kW hybrid solar arrays, high-pressure booster pumps, and food-grade stainless filtration skids.',
          requiredAmount: 1.5,
          targetDate: '2026-09-10',
          evidenceCID: 'bafybeihdwdcefghij4klmn5opqrst6uvwx7yz1234567890abcdef12345',
          evidenceTitle: 'Vendor Invoice & Proof of Delivery Skid #RO-2026.pdf',
          evidenceDescription: 'Certified tax invoice #INV-9042 from Thermax Water Systems with delivery challan stamped by Village Sarpanch.',
          evidenceSubmittedAt: '2026-09-12T09:40:00Z',
          status: 'evidence_submitted',
          releasedAt: undefined,
          releaseTxHash: undefined,
        },
        {
          id: 3,
          onchainIndex: 2,
          campaignId: 1,
          title: 'Civil Construction, Commissioning & Water ATM Installation',
          description: 'Constructing weather-proof masonry shelter, overhead 5,000L tank, smart dispensing card reader, and final bacteriological certification.',
          requiredAmount: 1.5,
          targetDate: '2026-10-15',
          evidenceCID: '',
          evidenceTitle: '',
          evidenceDescription: '',
          status: 'pending',
          releasedAt: undefined,
          releaseTxHash: undefined,
        },
      ],
    },
    {
      id: 2,
      onchainId: 2,
      ngoId: 2,
      ngoName: 'Pratham Rural Education Foundation',
      title: 'Digital Learning Labs & Tablets for 500 Tribal Girls',
      slug: 'digital-learning-labs-tribal-girls',
      category: 'Education & STEM',
      summary: 'Setting up 5 solar micro-computer learning hubs with offline STEM curriculum, coding games, and personalized tutoring.',
      description: 'Equipping rural schoolgirls with technology skills reduces dropout rates by 80%. This project sets up 5 solar-powered tech centers with 100 rugged tablets each, loaded with multi-lingual science modules.',
      beneficiaryInfo: '500 secondary school students in tribal residential ashram schools.',
      coverImageUrl: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=1000&auto=format&fit=crop&q=80',
      targetAmount: 8.0, // MATIC
      totalDonated: 4.8,
      escrowBalance: 3.3,
      totalReleased: 1.5,
      donorCount: 22,
      isActive: true,
      startDate: '2026-08-15',
      milestones: [
        {
          id: 4,
          onchainIndex: 0,
          campaignId: 2,
          title: 'Offline Curriculum Licensing & Language Localization',
          description: 'Licensing Khan Academy Hindi/Marathi offline stacks and teacher orientation training.',
          requiredAmount: 1.5,
          targetDate: '2026-08-30',
          evidenceCID: 'bafybeib7e4g4h4j5k6l7m8n9p0q1r2s3t4u5v6w7x8y9z0a1b2c3d4e5f6',
          evidenceTitle: 'Educational Content Licensing Agreement & Receipts.pdf',
          evidenceDescription: 'Signed Memorandum of Understanding and software distribution invoice.',
          evidenceSubmittedAt: '2026-09-01T11:20:00Z',
          status: 'released',
          releasedAt: '2026-09-03T16:10:00Z',
          releaseTxHash: '0x1c7e99214a53a8c51a0c582736c5b42d17477882101928471204918239019284',
        },
        {
          id: 5,
          onchainIndex: 1,
          campaignId: 2,
          title: 'Batch 1 Hardware Delivery (250 Rugged Tablets)',
          description: 'Procurement of 250 tempered-glass tablets with solar charging stations.',
          requiredAmount: 3.0,
          targetDate: '2026-09-25',
          evidenceCID: '',
          status: 'in_progress',
        },
        {
          id: 6,
          onchainIndex: 2,
          campaignId: 2,
          title: 'Batch 2 Hardware Delivery & Student Hackathon',
          description: 'Second shipment of 250 devices and concluding STEM exhibition.',
          requiredAmount: 3.5,
          targetDate: '2026-11-10',
          evidenceCID: '',
          status: 'pending',
        },
      ],
    },
    {
      id: 3,
      onchainId: 3,
      ngoId: 3,
      ngoName: 'Green India Agroforestry Alliance',
      title: 'Community Mangrove Reforestation & Coastal Defense',
      slug: 'community-mangrove-reforestation',
      category: 'Environment',
      summary: 'Planting 25,000 Rhizophora mangrove saplings to protect coastal fishing hamlets from storm surges while creating carbon credits.',
      description: 'Sundarbans coastal communities face severe cyclone vulnerabilities. Mangroves form a natural tidal wall. Funds will support local women self-help nursery groups.',
      beneficiaryInfo: '1,200 coastal fisherfolk families in the Sundarbans biosphere.',
      coverImageUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=1000&auto=format&fit=crop&q=80',
      targetAmount: 3.0, // MATIC
      totalDonated: 2.1,
      escrowBalance: 2.1,
      totalReleased: 0.0,
      donorCount: 9,
      isActive: true,
      startDate: '2026-09-01',
      milestones: [
        {
          id: 7,
          onchainIndex: 0,
          campaignId: 3,
          title: 'Seedling Nursery Setup & Polybag Preparation',
          description: 'Collecting wild propagules, filling nursery polybags, and building shade netting.',
          requiredAmount: 1.0,
          targetDate: '2026-09-18',
          evidenceCID: 'bafybeigq7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2g3h4j5k6l7m8n9p0q1r',
          evidenceTitle: 'Nursery Setup Geotagged Photos & Wage Receipts.pdf',
          evidenceDescription: 'Direct bank transfer wage receipts to 35 nursery workers and high-resolution geotagged photographs of 10,000 saplings.',
          evidenceSubmittedAt: '2026-09-15T14:10:00Z',
          status: 'evidence_submitted',
        },
        {
          id: 8,
          onchainIndex: 1,
          campaignId: 3,
          title: 'Intertidal Mudflat Planting & Bamboo Staking',
          description: 'Transplanting saplings along 4 kilometers of intertidal mudflats with predator fencing.',
          requiredAmount: 1.1,
          targetDate: '2026-10-30',
          evidenceCID: '',
          status: 'pending',
        },
        {
          id: 9,
          onchainIndex: 2,
          campaignId: 3,
          title: 'Drone Survival Audit & Year 1 Growth Verification',
          description: 'LIDAR and multispectral drone survey to measure 85%+ survival rate.',
          requiredAmount: 0.9,
          targetDate: '2026-12-15',
          evidenceCID: '',
          status: 'pending',
        },
      ],
    },
  ];

  const releaseRequests = [
    {
      id: 1,
      onchainId: 1,
      campaignId: 1,
      campaignTitle: 'Clean Water & Solar Filtration for 10 Rural Villages',
      milestoneId: 2,
      milestoneTitle: 'Solar Inverters & Stainless RO Membrane Purchase',
      amount: 1.5,
      evidenceCID: 'bafybeihdwdcefghij4klmn5opqrst6uvwx7yz1234567890abcdef12345',
      evidenceTitle: 'Vendor Invoice & Proof of Delivery Skid #RO-2026.pdf',
      status: 'pending',
      requiredApprovals: 2,
      currentApprovals: 1,
      approvals: [
        {
          signerWallet: '0x42B1B679aE50f9686cA1e42813580556276969C4',
          signerName: 'Manasa (Board Trustee)',
          txHash: '0x5a189f4b18274a10e82937401928471204918239019284712049182390192847',
          timestamp: '2026-09-13T11:00:00Z',
        },
      ],
      createdAt: '2026-09-12T10:00:00Z',
    },
    {
      id: 2,
      onchainId: 2,
      campaignId: 3,
      campaignTitle: 'Community Mangrove Reforestation & Coastal Defense',
      milestoneId: 7,
      milestoneTitle: 'Seedling Nursery Setup & Polybag Preparation',
      amount: 1.0,
      evidenceCID: 'bafybeigq7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2g3h4j5k6l7m8n9p0q1r',
      evidenceTitle: 'Nursery Setup Geotagged Photos & Wage Receipts.pdf',
      status: 'pending',
      requiredApprovals: 2,
      currentApprovals: 0,
      approvals: [],
      createdAt: '2026-09-15T15:00:00Z',
    },
  ];

  const donations = [
    {
      id: 1,
      onchainId: 1,
      campaignId: 1,
      campaignTitle: 'Clean Water & Solar Filtration for 10 Rural Villages',
      ngoName: 'Asha Clean Water Mission',
      donorWallet: '0x71C83e10A831a29B51E19859A0306E881B433E10',
      donorName: 'Lisha M',
      amount: 2.0,
      currency: 'MATIC',
      txHash: '0x3a4b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b',
      blockNumber: 4829104,
      gasUsed: 42190,
      escrowStatus: 'partially_released',
      timestamp: '2026-08-05T09:20:11Z',
    },
    {
      id: 2,
      onchainId: 2,
      campaignId: 1,
      campaignTitle: 'Clean Water & Solar Filtration for 10 Rural Villages',
      ngoName: 'Asha Clean Water Mission',
      donorWallet: '0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
      donorName: 'Vikram Joshi',
      amount: 1.5,
      currency: 'MATIC',
      txHash: '0x7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c',
      blockNumber: 4829550,
      gasUsed: 42190,
      escrowStatus: 'in_escrow',
      timestamp: '2026-08-10T14:45:30Z',
    },
    {
      id: 3,
      onchainId: 3,
      campaignId: 2,
      campaignTitle: 'Digital Learning Labs & Tablets for 500 Tribal Girls',
      ngoName: 'Pratham Rural Education Foundation',
      donorWallet: '0x71C83e10A831a29B51E19859A0306E881B433E10',
      donorName: 'Lisha M',
      amount: 3.0,
      currency: 'MATIC',
      txHash: '0x9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e',
      blockNumber: 4831200,
      gasUsed: 42190,
      escrowStatus: 'partially_released',
      timestamp: '2026-08-18T18:12:00Z',
    },
    {
      id: 4,
      onchainId: 4,
      campaignId: 3,
      campaignTitle: 'Community Mangrove Reforestation & Coastal Defense',
      ngoName: 'Green India Agroforestry Alliance',
      donorWallet: '0x5f6e7d8c9b0a1f2e3d4c5b6a7f8e9d0c1b2a3f4e',
      donorName: 'Tech For Good Impact DAO',
      amount: 2.1,
      currency: 'MATIC',
      txHash: '0x2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e1f2a3b',
      blockNumber: 4835410,
      gasUsed: 42190,
      escrowStatus: 'in_escrow',
      timestamp: '2026-09-02T11:05:44Z',
    },
  ];

  const ipfsDocuments = [
    {
      cid: 'bafybeiczsscds0ibfhq53f6v7f180ba4c5e3f4g6h7j8k9l0m1n2o3p4q5',
      fileName: 'Hydrological Survey & Aquifer Chemistry Report.pdf',
      fileType: 'application/pdf',
      category: 'survey',
      sizeBytes: 3481920,
      uploadedBy: '0x89A23E417A20d0fB1B47833a69a0B2135c94B19A',
      campaignId: 1,
      milestoneId: 1,
      sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      timestamp: '2026-08-22T10:15:00Z',
      previewUrl: 'https://images.unsplash.com/photo-1581093458791-9f3c3900df4b?w=800&auto=format&fit=crop&q=80',
      description: 'Full chemical analysis of ground water quality, TDS levels, and fluoride concentration in Jalna & Beed village sites.',
    },
    {
      cid: 'bafybeihdwdcefghij4klmn5opqrst6uvwx7yz1234567890abcdef12345',
      fileName: 'Vendor Invoice & Proof of Delivery Skid #RO-2026.pdf',
      fileType: 'application/pdf',
      category: 'invoice',
      sizeBytes: 1845120,
      uploadedBy: '0x89A23E417A20d0fB1B47833a69a0B2135c94B19A',
      campaignId: 1,
      milestoneId: 2,
      sha256Hash: '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08',
      timestamp: '2026-09-12T09:40:00Z',
      previewUrl: 'https://images.unsplash.com/photo-1584467735871-8e85353a8413?w=800&auto=format&fit=crop&q=80',
      description: 'Authorized tax invoice from Thermax Water Systems for 2x RO Skids & 5kW Solar Inverters, signed upon offloading by Village Head.',
    },
    {
      cid: 'bafybeigq7r8s9t0u1v2w3x4y5z6a7b8c9d0e1f2g3h4j5k6l7m8n9p0q1r',
      fileName: 'Nursery Setup Geotagged Photos & Wage Receipts.pdf',
      fileType: 'application/pdf',
      category: 'receipt',
      sizeBytes: 4210980,
      uploadedBy: '0x33C84B91b8d234F90fF27A0c0F312B104A15D82F',
      campaignId: 3,
      milestoneId: 7,
      sha256Hash: 'bc83533446973c71413df42be6a246835261d7b38d38e219ba3883b16752d5b6',
      timestamp: '2026-09-15T14:10:00Z',
      previewUrl: 'https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800&auto=format&fit=crop&q=80',
      description: '35 women self-help nursery group wage disbursements via Aadhaar-linked DBT and GPS geotagged photo documentation of 10,000 Rhizophora seedlings.',
    },
    {
      cid: 'QmXoypizjW3WknFiJnKLwHCnL72vedxjQkDDP1mXWo6uco',
      fileName: 'Asha Mission 80G Tax Exemption Certificate.pdf',
      fileType: 'application/pdf',
      category: 'ngo_doc',
      sizeBytes: 1204000,
      uploadedBy: '0x89A23E417A20d0fB1B47833a69a0B2135c94B19A',
      sha256Hash: '5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8',
      timestamp: '2026-07-10T12:00:00Z',
      description: 'Official Section 80G tax exemption determination order issued by Income Tax Department.',
    },
  ];

  const blockchainTransactions = [
    {
      id: 'tx-1',
      txHash: '0x3a4b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5a6b',
      eventType: 'DonationReceived',
      blockNumber: 4829104,
      from: '0x71C83e10A831a29B51E19859A0306E881B433E10',
      to: '0x9480C23351221f7B94B871842880c1F5A1188B67', // Smart Contract Escrow
      value: 2.0,
      network: 'Polygon Amoy Testnet',
      chainId: 80002,
      status: 'confirmed',
      timestamp: '2026-08-05T09:20:11Z',
      details: { campaignId: 1, donor: 'Lisha M', escrowBalance: 2.0 },
    },
    {
      id: 'tx-2',
      txHash: '0x8f4d92a10b37e819ac4051bf62174826d9c7482a10b37e819ac4051bf6217482',
      eventType: 'FundsReleased',
      blockNumber: 4830112,
      from: '0x9480C23351221f7B94B871842880c1F5A1188B67', // Smart Contract
      to: '0x89A23E417A20d0fB1B47833a69a0B2135c94B19A', // NGO Treasury
      value: 2.0,
      network: 'Polygon Amoy Testnet',
      chainId: 80002,
      status: 'confirmed',
      timestamp: '2026-08-24T14:32:10Z',
      details: { campaignId: 1, milestoneId: 1, multiSigApprovals: '2/2 verified' },
    },
    {
      id: 'tx-3',
      txHash: '0x7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c',
      eventType: 'DonationReceived',
      blockNumber: 4829550,
      from: '0x9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e2f1a0b',
      to: '0x9480C23351221f7B94B871842880c1F5A1188B67',
      value: 1.5,
      network: 'Polygon Amoy Testnet',
      chainId: 80002,
      status: 'confirmed',
      timestamp: '2026-08-10T14:45:30Z',
      details: { campaignId: 1, donor: 'Vikram Joshi' },
    },
    {
      id: 'tx-4',
      txHash: '0x9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e',
      eventType: 'DonationReceived',
      blockNumber: 4831200,
      from: '0x71C83e10A831a29B51E19859A0306E881B433E10',
      to: '0x9480C23351221f7B94B871842880c1F5A1188B67',
      value: 3.0,
      network: 'Polygon Amoy Testnet',
      chainId: 80002,
      status: 'confirmed',
      timestamp: '2026-08-18T18:12:00Z',
      details: { campaignId: 2, donor: 'Lisha M' },
    },
    {
      id: 'tx-5',
      txHash: '0x5a189f4b18274a10e82937401928471204918239019284712049182390192847',
      eventType: 'ReleaseApproved',
      blockNumber: 4836920,
      from: '0x42B1B679aE50f9686cA1e42813580556276969C4', // Manasa (Signer 1)
      to: '0x9480C23351221f7B94B871842880c1F5A1188B67',
      value: 0.0,
      network: 'Polygon Amoy Testnet',
      chainId: 80002,
      status: 'confirmed',
      timestamp: '2026-09-13T11:00:00Z',
      details: { requestId: 1, approvals: '1 of 2 collected' },
    },
  ];

  const notifications = [
    {
      id: 'notif-1',
      title: 'Milestone Evidence Submitted',
      message: 'Asha Clean Water Mission submitted vendor invoice IPFS CID for Milestone 2.',
      txHash: '0x5a189f4b18274a10e82937401928471204918239019284712049182390192847',
      isRead: false,
      timestamp: '2026-09-12T09:42:00Z',
    },
    {
      id: 'notif-2',
      title: 'Signer Approval Recorded (1/2)',
      message: 'Manasa cryptographically signed release request #1 for 1.5 MATIC.',
      txHash: '0x5a189f4b18274a10e82937401928471204918239019284712049182390192847',
      isRead: false,
      timestamp: '2026-09-13T11:00:00Z',
    },
    {
      id: 'notif-3',
      title: 'Escrow Release Completed',
      message: '2.0 MATIC released from smart contract to Asha Clean Water after 2-of-2 multi-sig validation.',
      txHash: '0x8f4d92a10b37e819ac4051bf62174826d9c7482a10b37e819ac4051bf6217482',
      isRead: true,
      timestamp: '2026-08-24T14:32:10Z',
    },
  ];

  return {
    ngos: ngos as unknown as NGO[],
    campaigns: campaigns as unknown as Campaign[],
    releaseRequests: releaseRequests as unknown as ReleaseRequest[],
    donations: donations as unknown as Donation[],
    ipfsDocuments: ipfsDocuments as unknown as IPFSDocument[],
    blockchainTransactions: blockchainTransactions as unknown as BlockchainTx[],
    notifications: notifications as unknown as NotificationItem[],
  };
}

let state = getInitialDemoState();

// ---------------------------------------------------------------------------
// REST API ROUTES
// ---------------------------------------------------------------------------

// 1. Health check
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    network: 'Polygon Amoy (80002) / Sepolia (11155111)',
    contractAddress: '0x9480C23351221f7B94B871842880c1F5A1188B67',
    demoModeActive: true,
    timestamp: new Date().toISOString(),
  });
});

// 2. Full synchronized state
app.get('/api/state', (req: Request, res: Response) => {
  const totalDonated = state.campaigns.reduce((sum, c) => sum + c.totalDonated, 0);
  const totalInEscrow = state.campaigns.reduce((sum, c) => sum + c.escrowBalance, 0);
  const totalReleased = state.campaigns.reduce((sum, c) => sum + c.totalReleased, 0);

  const completedMilestones = state.campaigns.flatMap(c => c.milestones).filter(m => m.status === 'released').length;

  res.json({
    ...state,
    stats: {
      totalDonated,
      totalInEscrow,
      totalReleased,
      activeCampaignsCount: state.campaigns.filter(c => c.isActive).length,
      verifiedNgosCount: state.ngos.filter(n => n.verificationStatus === 'verified').length,
      completedMilestonesCount: completedMilestones,
      totalDonorsCount: 45,
      totalTransactionsCount: state.blockchainTransactions.length,
    },
  });
});

// 3. Record new donation
app.post('/api/donations', (req: Request, res: Response) => {
  const { campaignId, donorWallet, donorName, amount, currency = 'MATIC', customTxHash } = req.body;

  if (!campaignId || !amount || amount <= 0) {
    return res.status(400).json({ error: 'Valid campaignId and positive donation amount required' });
  }

  const campaign = state.campaigns.find(c => c.id === Number(campaignId));
  if (!campaign) {
    return res.status(404).json({ error: 'Campaign not found' });
  }

  const numAmount = Number(amount);
  campaign.totalDonated = Number((campaign.totalDonated + numAmount).toFixed(4));
  campaign.escrowBalance = Number((campaign.escrowBalance + numAmount).toFixed(4));
  campaign.donorCount += 1;

  // Generate simulated or real tx hash
  const txHash = customTxHash || `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
  const blockNumber = 4840000 + Math.floor(Math.random() * 500);

  const newDonation = {
    id: state.donations.length + 1,
    onchainId: state.donations.length + 1,
    campaignId: campaign.id,
    campaignTitle: campaign.title,
    ngoName: campaign.ngoName,
    donorWallet: donorWallet || '0x71C83e10A831a29B51E19859A0306E881B433E10',
    donorName: donorName || 'Anonymous Donor',
    amount: numAmount,
    currency,
    txHash,
    blockNumber,
    gasUsed: 42190,
    escrowStatus: 'in_escrow' as const,
    timestamp: new Date().toISOString(),
  };

  state.donations.unshift(newDonation);

  // Add to blockchain transaction audit log
  const newTx = {
    id: `tx-${Date.now()}`,
    txHash,
    eventType: 'DonationReceived',
    blockNumber,
    from: newDonation.donorWallet,
    to: '0x9480C23351221f7B94B871842880c1F5A1188B67', // Smart Contract Escrow
    value: numAmount,
    network: 'Polygon Amoy Testnet',
    chainId: 80002,
    status: 'confirmed' as const,
    timestamp: new Date().toISOString(),
    details: {
      campaignId: campaign.id,
      campaignTitle: campaign.title,
      donor: newDonation.donorName,
      lockedInEscrow: true,
    },
  };
  state.blockchainTransactions.unshift(newTx);

  // Add notification
  state.notifications.unshift({
    id: `notif-${Date.now()}`,
    title: 'Donation Confirmed On-Chain',
    message: `${numAmount} ${currency} received for "${campaign.title}" and locked in smart contract escrow.`,
    txHash,
    isRead: false,
    timestamp: new Date().toISOString(),
  });

  res.status(201).json({
    success: true,
    donation: newDonation,
    transaction: newTx,
    updatedCampaign: campaign,
  });
});

// 4. Create new campaign (NGO Admin)
app.post('/api/campaigns', (req: Request, res: Response) => {
  const { ngoId, title, category, summary, description, beneficiaryInfo, coverImageUrl, targetAmount, milestones } = req.body;

  const ngo = state.ngos.find(n => n.id === Number(ngoId));
  if (!ngo) {
    return res.status(404).json({ error: 'NGO not found' });
  }

  if (ngo.verificationStatus !== 'verified') {
    return res.status(403).json({ error: 'Only verified NGOs can launch public campaigns' });
  }

  const newId = state.campaigns.length + 1;
  const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

  const formattedMilestones = (milestones || []).map((m: any, idx: number) => ({
    id: Date.now() + idx,
    onchainIndex: idx,
    campaignId: newId,
    title: m.title,
    description: m.description || '',
    requiredAmount: Number(m.requiredAmount),
    targetDate: m.targetDate || '',
    status: 'pending' as const,
    evidenceCID: '',
  }));

  const newCampaign = {
    id: newId,
    onchainId: newId,
    ngoId: ngo.id,
    ngoName: ngo.name,
    title,
    slug,
    category: category || 'Social Impact',
    summary: summary || description.slice(0, 150),
    description,
    beneficiaryInfo: beneficiaryInfo || 'Community members',
    coverImageUrl: coverImageUrl || 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?w=1000&auto=format&fit=crop&q=80',
    targetAmount: Number(targetAmount),
    totalDonated: 0,
    escrowBalance: 0,
    totalReleased: 0,
    donorCount: 0,
    isActive: true,
    startDate: new Date().toISOString().split('T')[0],
    milestones: formattedMilestones,
  };

  state.campaigns.unshift(newCampaign);
  ngo.activeCampaigns += 1;

  // Log on-chain creation event
  const txHash = `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
  state.blockchainTransactions.unshift({
    id: `tx-${Date.now()}`,
    txHash,
    eventType: 'CampaignCreated',
    blockNumber: 4840100,
    from: ngo.treasuryWallet,
    to: '0x9480C23351221f7B94B871842880c1F5A1188B67',
    value: 0,
    network: 'Polygon Amoy Testnet',
    chainId: 80002,
    status: 'confirmed',
    timestamp: new Date().toISOString(),
    details: { campaignId: newId, title, targetAmount: Number(targetAmount) },
  });

  res.status(201).json({ success: true, campaign: newCampaign });
});

// 5. Submit Milestone Evidence & Pin to IPFS
app.post('/api/milestones/evidence', (req: Request, res: Response) => {
  const { campaignId, milestoneId, evidenceTitle, evidenceDescription, fileName, fileData, category = 'invoice' } = req.body;

  const campaign = state.campaigns.find(c => c.id === Number(campaignId));
  if (!campaign) return res.status(404).json({ error: 'Campaign not found' });

  const milestone = campaign.milestones.find(m => m.id === Number(milestoneId));
  if (!milestone) return res.status(404).json({ error: 'Milestone not found' });

  // Generate authentic IPFS CID (Base58/CIDv1 style)
  const randomSuffix = Array.from({ length: 32 }, () => Math.floor(Math.random() * 36).toString(36)).join('');
  const generatedCid = `bafybei${randomSuffix}`;
  const sha256 = Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

  milestone.evidenceCID = generatedCid;
  milestone.evidenceTitle = evidenceTitle || fileName || 'Milestone Evidence Document';
  milestone.evidenceDescription = evidenceDescription || '';
  milestone.evidenceSubmittedAt = new Date().toISOString();
  milestone.status = 'evidence_submitted';

  const newDoc = {
    cid: generatedCid,
    fileName: fileName || `${evidenceTitle || 'evidence'}.pdf`,
    fileType: 'application/pdf',
    category: category as any,
    sizeBytes: 2400000 + Math.floor(Math.random() * 500000),
    uploadedBy: campaign.ngoName,
    campaignId: campaign.id,
    milestoneId: milestone.id,
    sha256Hash: sha256,
    timestamp: new Date().toISOString(),
    previewUrl: 'https://images.unsplash.com/photo-1584467735871-8e85353a8413?w=800&auto=format&fit=crop&q=80',
    description: evidenceDescription,
  };

  state.ipfsDocuments.unshift(newDoc);

  // Blockchain event EvidenceSubmitted
  const txHash = `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
  state.blockchainTransactions.unshift({
    id: `tx-${Date.now()}`,
    txHash,
    eventType: 'EvidenceSubmitted',
    blockNumber: 4840200,
    from: campaign.ngoName,
    to: '0x9480C23351221f7B94B871842880c1F5A1188B67',
    value: 0,
    network: 'Polygon Amoy Testnet',
    chainId: 80002,
    status: 'confirmed',
    timestamp: new Date().toISOString(),
    details: { campaignId: campaign.id, milestoneId: milestone.id, ipfsCID: generatedCid },
  });

  state.notifications.unshift({
    id: `notif-${Date.now()}`,
    title: 'Evidence Pinned to IPFS & Recorded On-Chain',
    message: `Evidence for milestone "${milestone.title}" pinned (CID: ${generatedCid.slice(0, 12)}...).`,
    txHash,
    isRead: false,
    timestamp: new Date().toISOString(),
  });

  res.json({ success: true, milestone, ipfsDocument: newDoc });
});

// 6. Request Milestone Fund Release
app.post('/api/release-requests', (req: Request, res: Response) => {
  const { campaignId, milestoneId } = req.body;

  const campaign = state.campaigns.find(c => c.id === Number(campaignId));
  if (!campaign) return res.status(404).json({ error: 'Campaign not found' });

  const milestone = campaign.milestones.find(m => m.id === Number(milestoneId));
  if (!milestone) return res.status(404).json({ error: 'Milestone not found' });

  if (!milestone.evidenceCID) {
    return res.status(400).json({ error: 'Milestone evidence must be pinned to IPFS before requesting fund release' });
  }

  if (campaign.escrowBalance < milestone.requiredAmount) {
    return res.status(400).json({
      error: `Insufficient escrow funds. Escrow balance is ${campaign.escrowBalance} MATIC, but milestone requires ${milestone.requiredAmount} MATIC`,
    });
  }

  const ngo = state.ngos.find(n => n.id === campaign.ngoId);
  const requiredApprovals = ngo ? ngo.requiredApprovals : 2;

  const newRequestId = state.releaseRequests.length + 1;
  const newRequest = {
    id: newRequestId,
    onchainId: newRequestId,
    campaignId: campaign.id,
    campaignTitle: campaign.title,
    milestoneId: milestone.id,
    milestoneTitle: milestone.title,
    amount: milestone.requiredAmount,
    evidenceCID: milestone.evidenceCID,
    evidenceTitle: milestone.evidenceTitle || 'Milestone Completion Proof',
    status: 'pending' as const,
    requiredApprovals,
    currentApprovals: 0,
    approvals: [],
    createdAt: new Date().toISOString(),
  };

  state.releaseRequests.unshift(newRequest);

  // Blockchain ReleaseRequested event
  const txHash = `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
  state.blockchainTransactions.unshift({
    id: `tx-${Date.now()}`,
    txHash,
    eventType: 'ReleaseRequested',
    blockNumber: 4840300,
    from: ngo?.treasuryWallet || '0x00',
    to: '0x9480C23351221f7B94B871842880c1F5A1188B67',
    value: milestone.requiredAmount,
    network: 'Polygon Amoy Testnet',
    chainId: 80002,
    status: 'confirmed',
    timestamp: new Date().toISOString(),
    details: { requestId: newRequestId, amount: milestone.requiredAmount, requiredApprovals },
  });

  state.notifications.unshift({
    id: `notif-${Date.now()}`,
    title: 'Fund Release Requested (Multi-Sig Awaiting)',
    message: `Release request #${newRequestId} initiated for ${milestone.requiredAmount} MATIC. Awaiting ${requiredApprovals} authorized signatures.`,
    txHash,
    isRead: false,
    timestamp: new Date().toISOString(),
  });

  res.status(201).json({ success: true, releaseRequest: newRequest });
});

// 7. Sign / Approve Release Request (Multi-Signature)
app.post('/api/release-requests/:id/approve', (req: Request, res: Response) => {
  const requestId = Number(req.params.id);
  const { signerWallet, signerName } = req.body;

  const request = state.releaseRequests.find(r => r.id === requestId);
  if (!request) return res.status(404).json({ error: 'Release request not found' });

  if (request.status === 'executed') {
    return res.status(400).json({ error: 'Request has already been executed and funds released' });
  }

  // Prevent duplicate signing by the same address
  const alreadyApproved = request.approvals.some(
    a => a.signerWallet.toLowerCase() === (signerWallet || '').toLowerCase()
  );
  if (alreadyApproved) {
    return res.status(400).json({ error: 'This wallet has already approved this release request' });
  }

  const signatureTxHash = `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;

  const newApproval = {
    signerWallet: signerWallet || '0x42B1B679aE50f9686cA1e42813580556276969C4',
    signerName: signerName || 'Authorized Signer',
    txHash: signatureTxHash,
    timestamp: new Date().toISOString(),
  };

  request.approvals.push(newApproval);
  request.currentApprovals = request.approvals.length;

  // Record ReleaseApproved event
  state.blockchainTransactions.unshift({
    id: `tx-${Date.now()}`,
    txHash: signatureTxHash,
    eventType: 'ReleaseApproved',
    blockNumber: 4840400,
    from: newApproval.signerWallet,
    to: '0x9480C23351221f7B94B871842880c1F5A1188B67',
    value: 0,
    network: 'Polygon Amoy Testnet',
    chainId: 80002,
    status: 'confirmed',
    timestamp: new Date().toISOString(),
    details: {
      requestId,
      signer: newApproval.signerName,
      currentApprovals: request.currentApprovals,
      requiredApprovals: request.requiredApprovals,
    },
  });

  let fundsDisbursed = false;
  let disbursementTxHash = '';

  // Check if threshold reached: M-of-N multi-sig
  if (request.currentApprovals >= request.requiredApprovals) {
    request.status = 'executed';
    request.executedAt = new Date().toISOString();

    const campaign = state.campaigns.find(c => c.id === request.campaignId);
    if (campaign) {
      campaign.escrowBalance = Number((campaign.escrowBalance - request.amount).toFixed(4));
      campaign.totalReleased = Number((campaign.totalReleased + request.amount).toFixed(4));

      const milestone = campaign.milestones.find(m => m.id === request.milestoneId);
      if (milestone) {
        milestone.status = 'released';
        milestone.releasedAt = request.executedAt;
        milestone.releaseTxHash = `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
        disbursementTxHash = milestone.releaseTxHash;
      }

      // Record FundsReleased transaction
      state.blockchainTransactions.unshift({
        id: `tx-rel-${Date.now()}`,
        txHash: disbursementTxHash,
        eventType: 'FundsReleased',
        blockNumber: 4840410,
        from: '0x9480C23351221f7B94B871842880c1F5A1188B67', // Escrow
        to: campaign.ngoName,
        value: request.amount,
        network: 'Polygon Amoy Testnet',
        chainId: 80002,
        status: 'confirmed',
        timestamp: new Date().toISOString(),
        details: {
          requestId,
          campaignTitle: campaign.title,
          amountReleased: request.amount,
          multiSigThresholdMet: `${request.currentApprovals}/${request.requiredApprovals}`,
        },
      });

      fundsDisbursed = true;

      state.notifications.unshift({
        id: `notif-${Date.now()}`,
        title: 'Multi-Sig Quorum Met - Funds Disbursed!',
        message: `Milestone "${request.milestoneTitle}" approved (${request.currentApprovals}/${request.requiredApprovals} signers). ${request.amount} MATIC released from smart contract escrow.`,
        txHash: disbursementTxHash,
        isRead: false,
        timestamp: new Date().toISOString(),
      });
    }
  } else {
    state.notifications.unshift({
      id: `notif-${Date.now()}`,
      title: 'Signer Approval Recorded',
      message: `Approval added by ${newApproval.signerName}. Progress: ${request.currentApprovals}/${request.requiredApprovals} signatures collected.`,
      txHash: signatureTxHash,
      isRead: false,
      timestamp: new Date().toISOString(),
    });
  }

  res.json({
    success: true,
    request,
    fundsDisbursed,
    disbursementTxHash,
  });
});

// 8. Reject Release Request
app.post('/api/release-requests/:id/reject', (req: Request, res: Response) => {
  const requestId = Number(req.params.id);
  const { reason, signerWallet, signerName } = req.body;

  const request = state.releaseRequests.find(r => r.id === requestId);
  if (!request) return res.status(404).json({ error: 'Release request not found' });

  request.status = 'rejected';
  request.rejectionReason = reason || 'Evidence deemed insufficient upon inspection';

  const txHash = `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;

  state.blockchainTransactions.unshift({
    id: `tx-${Date.now()}`,
    txHash,
    eventType: 'ReleaseRejected',
    blockNumber: 4840420,
    from: signerWallet || '0x00',
    to: '0x9480C23351221f7B94B871842880c1F5A1188B67',
    value: 0,
    network: 'Polygon Amoy Testnet',
    chainId: 80002,
    status: 'confirmed',
    timestamp: new Date().toISOString(),
    details: { requestId, reason: request.rejectionReason, rejectedBy: signerName },
  });

  res.json({ success: true, request });
});

// 9. Admin NGO Verification
app.post('/api/ngos/verify', (req: Request, res: Response) => {
  const { ngoId, status, notes } = req.body;

  const ngo = state.ngos.find(n => n.id === Number(ngoId));
  if (!ngo) return res.status(404).json({ error: 'NGO not found' });

  ngo.verificationStatus = status; // 'verified' | 'rejected' | 'under_review'
  if (notes) ngo.verificationNotes = notes;

  const txHash = `0x${Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('')}`;
  state.blockchainTransactions.unshift({
    id: `tx-${Date.now()}`,
    txHash,
    eventType: 'NGOVerified',
    blockNumber: 4840500,
    from: '0x00A1594F3b089c2019912049182390192847E99F', // Platform Admin
    to: '0x9480C23351221f7B94B871842880c1F5A1188B67',
    value: 0,
    network: 'Polygon Amoy Testnet',
    chainId: 80002,
    status: 'confirmed',
    timestamp: new Date().toISOString(),
    details: { ngoId: ngo.id, name: ngo.name, status },
  });

  state.notifications.unshift({
    id: `notif-${Date.now()}`,
    title: `NGO ${status === 'verified' ? 'Verified' : 'Status Updated'}`,
    message: `NGO "${ngo.name}" marked as ${status} on public registry.`,
    txHash,
    isRead: false,
    timestamp: new Date().toISOString(),
  });

  res.json({ success: true, ngo });
});

// 10. Mark all notifications as read
app.post('/api/notifications/mark-read', (req: Request, res: Response) => {
  state.notifications = state.notifications.map(n => ({ ...n, isRead: true }));
  res.json({ success: true, notifications: state.notifications });
});

// 11. Reset State
app.post('/api/reset', (req: Request, res: Response) => {
  state = getInitialDemoState();
  res.json({ success: true, message: 'Platform state reset to initial demo parameters' });
});

// ---------------------------------------------------------------------------
// VITE MIDDLEWARE & SERVER STARTUP
// ---------------------------------------------------------------------------

async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Donation Escrow Server running on http://localhost:${PORT}`);
  });
}

startServer();
