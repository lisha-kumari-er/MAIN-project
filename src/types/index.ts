export type UserRole = 'donor' | 'ngo_admin' | 'ngo_signer' | 'auditor' | 'platform_admin';

export type VerificationStatus = 'pending' | 'under_review' | 'verified' | 'rejected';

export type MilestoneStatus = 'pending' | 'in_progress' | 'evidence_submitted' | 'approved' | 'released';

export type EscrowStatus = 'in_escrow' | 'partially_released' | 'fully_released';

export type ReleaseRequestStatus = 'pending' | 'approved' | 'executed' | 'rejected';

export interface Signer {
  walletAddress: string;
  name: string;
  role: string;
  isActive: boolean;
}

export interface NGOVerificationDoc {
  name: string;
  cid: string;
  verifiedAt: string;
}

export interface NGO {
  id: number;
  onchainId: number;
  name: string;
  slug: string;
  registrationNumber: string;
  description: string;
  category: string;
  logoUrl: string;
  websiteUrl?: string;
  website?: string;
  headquarters?: string;
  foundedYear?: number;
  treasuryWallet: string;
  verificationStatus: VerificationStatus;
  verificationNotes?: string;
  requiredApprovals: number;
  signers: Signer[];
  signerAddresses?: string[];
  totalRaised: number;
  activeCampaigns: number;
  documents?: {
    title: string;
    type: string;
    ipfsCid: string;
  }[];
  verificationDocuments?: NGOVerificationDoc[];
}

export interface Milestone {
  id: number;
  onchainIndex: number;
  campaignId: number;
  title: string;
  description: string;
  requiredAmount: number; // In MATIC / ETH
  targetDate?: string;
  evidenceCID?: string;
  evidenceTitle?: string;
  evidenceDescription?: string;
  evidenceSubmittedAt?: string;
  status: MilestoneStatus;
  releasedAt?: string;
  releaseTxHash?: string;
}

export interface Campaign {
  id: number;
  onchainId: number;
  ngoId: number;
  ngoName: string;
  title: string;
  slug: string;
  category: string;
  summary: string;
  description: string;
  beneficiaryInfo: string;
  coverImageUrl: string;
  targetAmount: number; // In MATIC / ETH
  totalDonated: number;
  escrowBalance: number;
  totalReleased: number;
  donorCount: number;
  isActive: boolean;
  startDate: string;
  milestones: Milestone[];
}

export interface Donation {
  id: number;
  onchainId?: number;
  campaignId: number;
  campaignTitle: string;
  ngoName: string;
  donorWallet: string;
  donorName?: string;
  amount: number;
  currency: string;
  txHash: string;
  blockNumber: number;
  gasUsed: number;
  escrowStatus: EscrowStatus;
  timestamp: string;
}

export interface ReleaseApproval {
  signerWallet: string;
  signerName: string;
  txHash: string;
  timestamp: string;
}

export interface ReleaseRequest {
  id: number;
  onchainId: number;
  campaignId: number;
  campaignTitle: string;
  milestoneId: number;
  milestoneTitle: string;
  amount: number;
  evidenceCID: string;
  evidenceTitle: string;
  status: ReleaseRequestStatus;
  requiredApprovals: number;
  currentApprovals: number;
  approvals: ReleaseApproval[];
  rejectionReason?: string;
  executionTxHash?: string;
  disbursementTxHash?: string;
  createdAt: string;
  requestedAt?: string;
  executedAt?: string;
}

export interface IPFSDocument {
  cid: string;
  fileName: string;
  fileType: string;
  category: 'invoice' | 'receipt' | 'photo' | 'survey' | 'report' | 'ngo_doc' | 'certificate' | 'site_photo' | 'audit_report';
  sizeBytes: number;
  uploadedBy: string;
  campaignId?: number;
  milestoneId?: number;
  sha256Hash: string;
  timestamp: string;
  previewUrl?: string;
  description?: string;
}

export interface BlockchainTx {
  id: string;
  txHash: string;
  eventType: string;
  blockNumber: number;
  from: string;
  to: string;
  value: number;
  gasUsed?: number;
  network: string;
  chainId: number;
  status: 'confirmed' | 'pending' | 'failed';
  timestamp: string;
  details?: Record<string, any>;
}

export interface NotificationItem {
  id: string;
  recipientWallet?: string;
  role?: string;
  title: string;
  message: string;
  txHash?: string;
  isRead: boolean;
  timestamp: string;
}

export interface AppStats {
  totalDonated: number;
  totalInEscrow: number;
  totalReleased: number;
  activeCampaignsCount: number;
  verifiedNgosCount: number;
  completedMilestonesCount: number;
  totalDonorsCount: number;
  totalTransactionsCount: number;
}
