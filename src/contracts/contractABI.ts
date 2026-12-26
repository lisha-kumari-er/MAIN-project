export const DONATION_ESCROW_ADDRESS = '0x9480C23351221f7B94B871842880c1F5A1188B67';

export const DONATION_ESCROW_ABI = [
  // Events
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'ngoId', type: 'uint256' },
      { indexed: false, name: 'name', type: 'string' },
      { indexed: true, name: 'wallet', type: 'address' },
      { indexed: false, name: 'requiredApprovals', type: 'uint256' },
    ],
    name: 'NGORegistered',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'ngoId', type: 'uint256' },
      { indexed: false, name: 'status', type: 'bool' },
    ],
    name: 'NGOVerified',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'campaignId', type: 'uint256' },
      { indexed: true, name: 'ngoId', type: 'uint256' },
      { indexed: false, name: 'title', type: 'string' },
      { indexed: false, name: 'targetAmount', type: 'uint256' },
    ],
    name: 'CampaignCreated',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'donationId', type: 'uint256' },
      { indexed: true, name: 'donor', type: 'address' },
      { indexed: true, name: 'campaignId', type: 'uint256' },
      { indexed: false, name: 'amount', type: 'uint256' },
      { indexed: false, name: 'timestamp', type: 'uint256' },
    ],
    name: 'DonationReceived',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'campaignId', type: 'uint256' },
      { indexed: true, name: 'milestoneId', type: 'uint256' },
      { indexed: false, name: 'evidenceCID', type: 'string' },
      { indexed: false, name: 'timestamp', type: 'uint256' },
    ],
    name: 'EvidenceSubmitted',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'requestId', type: 'uint256' },
      { indexed: true, name: 'campaignId', type: 'uint256' },
      { indexed: true, name: 'milestoneId', type: 'uint256' },
      { indexed: false, name: 'amount', type: 'uint256' },
      { indexed: false, name: 'evidenceCID', type: 'string' },
    ],
    name: 'ReleaseRequested',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'requestId', type: 'uint256' },
      { indexed: true, name: 'signer', type: 'address' },
      { indexed: false, name: 'currentApprovals', type: 'uint256' },
      { indexed: false, name: 'requiredApprovals', type: 'uint256' },
    ],
    name: 'ReleaseApproved',
    type: 'event',
  },
  {
    anonymous: false,
    inputs: [
      { indexed: true, name: 'requestId', type: 'uint256' },
      { indexed: true, name: 'campaignId', type: 'uint256' },
      { indexed: true, name: 'milestoneId', type: 'uint256' },
      { indexed: true, name: 'ngoWallet', type: 'address' },
      { indexed: false, name: 'amount', type: 'uint256' },
      { indexed: false, name: 'timestamp', type: 'uint256' },
    ],
    name: 'FundsReleased',
    type: 'event',
  },

  // Functions
  {
    inputs: [{ name: '_campaignId', type: 'uint256' }],
    name: 'donate',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'payable',
    type: 'function',
  },
  {
    inputs: [
      { name: '_campaignId', type: 'uint256' },
      { name: '_milestoneId', type: 'uint256' },
      { name: '_evidenceCID', type: 'string' },
    ],
    name: 'submitMilestoneEvidence',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: '_campaignId', type: 'uint256' },
      { name: '_milestoneId', type: 'uint256' },
    ],
    name: 'requestMilestoneRelease',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [{ name: '_requestId', type: 'uint256' }],
    name: 'approveRelease',
    outputs: [],
    stateMutability: 'nonpayable',
    type: 'function',
  },
  {
    inputs: [
      { name: '_ngoId', type: 'uint256' },
      { name: '_title', type: 'string' },
      { name: '_description', type: 'string' },
      { name: '_targetAmount', type: 'uint256' },
    ],
    name: 'createCampaign',
    outputs: [{ name: '', type: 'uint256' }],
    stateMutability: 'nonpayable',
    type: 'function',
  },
] as const;
