// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title DonationEscrow
 * @author College Engineering Final Year Project Team
 * @notice Blockchain-Based Transparent Donation Tracking with Milestone-Based Escrow & Multi-Sig Approval
 * @dev Designed for deployment on Polygon Amoy Testnet (Chain ID 80002) or Ethereum Sepolia (Chain ID 11155111).
 *
 * KEY ARCHITECTURAL FEATURES:
 * 1. Immutable Donation Logging on Public Blockchain Ledger
 * 2. Smart Contract-Controlled Escrow: Donated funds remain locked until milestones are verified
 * 3. IPFS Content Identifier (CID) storage for invoices, receipts, and field evidence
 * 4. M-of-N Multi-Signature Approval from authorized NGO signers before fund release
 * 5. ReentrancyGuard and Checks-Effects-Interactions pattern for financial safety
 * 6. Comprehensive event emissions for off-chain indexing and dashboard synchronization
 */

contract DonationEscrow {
    // ------------------------------------------------------------------------
    // STATE VARIABLES & REENTRANCY GUARD
    // ------------------------------------------------------------------------
    address public owner;
    uint256 private _status; // 1 = NOT_ENTERED, 2 = ENTERED

    modifier nonReentrant() {
        require(_status != 2, "ReentrancyGuard: reentrant call");
        _status = 2;
        _;
        _status = 1;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Only platform administrator can call this");
        _;
    }

    // ------------------------------------------------------------------------
    // DATA STRUCTURES
    // ------------------------------------------------------------------------

    struct NGO {
        uint256 id;
        address payable wallet;
        string name;
        string registrationNumber;
        bool isVerified;
        address[] signers;
        uint256 requiredApprovals; // Threshold for multi-sig (e.g., 2 of 3)
        bool exists;
    }

    struct Campaign {
        uint256 id;
        uint256 ngoId;
        string title;
        string description;
        uint256 targetAmount;    // in wei
        uint256 totalDonated;    // in wei
        uint256 escrowBalance;   // in wei currently locked
        uint256 totalReleased;   // in wei released to NGO
        bool isActive;
        bool exists;
    }

    struct Milestone {
        uint256 id;
        uint256 campaignId;
        string title;
        string description;
        uint256 requiredAmount;  // in wei
        string evidenceCID;      // IPFS hash (e.g., Qm... or bafy...)
        bool isEvidenceSubmitted;
        bool isApproved;
        bool isReleased;
    }

    struct Donation {
        uint256 id;
        address donor;
        uint256 campaignId;
        uint256 amount;          // in wei
        uint256 timestamp;
    }

    struct ReleaseRequest {
        uint256 id;
        uint256 campaignId;
        uint256 milestoneId;
        uint256 amount;          // in wei
        string evidenceCID;      // IPFS hash of submitted evidence
        uint256 approvalCount;
        bool isExecuted;
        bool isRejected;
        bool exists;
    }

    // ------------------------------------------------------------------------
    // STORAGE MAPPINGS & COUNTERS
    // ------------------------------------------------------------------------
    uint256 public ngoCount;
    uint256 public campaignCount;
    uint256 public donationCount;
    uint256 public releaseRequestCount;

    mapping(uint256 => NGO) public ngos;
    mapping(uint256 => Campaign) public campaigns;
    mapping(uint256 => Milestone[]) internal campaignMilestones;
    mapping(uint256 => Donation) public donations;
    mapping(address => uint256[]) internal donorDonationIds;
    mapping(uint256 => ReleaseRequest) public releaseRequests;

    // Multi-signature approval tracking: requestId => (signerAddress => bool)
    mapping(uint256 => mapping(address => bool)) public hasApprovedRelease;

    // Quick lookup for authorized signers: ngoId => (signerAddress => bool)
    mapping(uint256 => mapping(address => bool)) public isAuthorizedSigner;

    // ------------------------------------------------------------------------
    // EVENTS (For real-time frontend and off-chain indexing)
    // ------------------------------------------------------------------------
    event NGORegistered(uint256 indexed ngoId, string name, address indexed wallet, uint256 requiredApprovals);
    event NGOVerified(uint256 indexed ngoId, bool status);
    event SignerAdded(uint256 indexed ngoId, address indexed signer);
    event SignerRemoved(uint256 indexed ngoId, address indexed signer);

    event CampaignCreated(uint256 indexed campaignId, uint256 indexed ngoId, string title, uint256 targetAmount);
    event MilestoneCreated(uint256 indexed campaignId, uint256 indexed milestoneId, string title, uint256 requiredAmount);
    
    event DonationReceived(
        uint256 indexed donationId,
        address indexed donor,
        uint256 indexed campaignId,
        uint256 amount,
        uint256 timestamp
    );

    event EvidenceSubmitted(
        uint256 indexed campaignId,
        uint256 indexed milestoneId,
        string evidenceCID,
        uint256 timestamp
    );

    event ReleaseRequested(
        uint256 indexed requestId,
        uint256 indexed campaignId,
        uint256 indexed milestoneId,
        uint256 amount,
        string evidenceCID
    );

    event ReleaseApproved(
        uint256 indexed requestId,
        address indexed signer,
        uint256 currentApprovals,
        uint256 requiredApprovals
    );

    event ReleaseRejected(
        uint256 indexed requestId,
        address indexed signer,
        string reason
    );

    event FundsReleased(
        uint256 indexed requestId,
        uint256 indexed campaignId,
        uint256 indexed milestoneId,
        address indexed ngoWallet,
        uint256 amount,
        uint256 timestamp
    );

    // ------------------------------------------------------------------------
    // CONSTRUCTOR
    // ------------------------------------------------------------------------
    constructor() {
        owner = msg.sender;
        _status = 1;
    }

    // ------------------------------------------------------------------------
    // NGO & SIGNER MANAGEMENT
    // ------------------------------------------------------------------------

    /**
     * @notice Registers a new NGO with initial signers and approval threshold
     */
    function registerNGO(
        string memory _name,
        string memory _regNumber,
        address payable _wallet,
        address[] memory _signers,
        uint256 _requiredApprovals
    ) external returns (uint256) {
        require(_wallet != address(0), "Invalid wallet address");
        require(_signers.length > 0, "At least one signer required");
        require(_requiredApprovals > 0 && _requiredApprovals <= _signers.length, "Invalid approval threshold");

        ngoCount++;
        uint256 newNgoId = ngoCount;

        NGO storage newNgo = ngos[newNgoId];
        newNgo.id = newNgoId;
        newNgo.wallet = _wallet;
        newNgo.name = _name;
        newNgo.registrationNumber = _regNumber;
        newNgo.isVerified = false; // Requires platform admin verification
        newNgo.requiredApprovals = _requiredApprovals;
        newNgo.exists = true;

        for (uint256 i = 0; i < _signers.length; i++) {
            address signer = _signers[i];
            require(signer != address(0), "Invalid signer address");
            require(!isAuthorizedSigner[newNgoId][signer], "Duplicate signer in list");
            
            newNgo.signers.push(signer);
            isAuthorizedSigner[newNgoId][signer] = true;
            emit SignerAdded(newNgoId, signer);
        }

        emit NGORegistered(newNgoId, _name, _wallet, _requiredApprovals);
        return newNgoId;
    }

    /**
     * @notice Verifies or revokes verification of an NGO (Admin only)
     */
    function verifyNGO(uint256 _ngoId, bool _statusVal) external onlyOwner {
        require(ngos[_ngoId].exists, "NGO does not exist");
        ngos[_ngoId].isVerified = _statusVal;
        emit NGOVerified(_ngoId, _statusVal);
    }

    // ------------------------------------------------------------------------
    // CAMPAIGN & MILESTONE MANAGEMENT
    // ------------------------------------------------------------------------

    /**
     * @notice Creates a new campaign under a verified NGO
     */
    function createCampaign(
        uint256 _ngoId,
        string memory _title,
        string memory _description,
        uint256 _targetAmount
    ) external returns (uint256) {
        require(ngos[_ngoId].exists, "NGO does not exist");
        require(ngos[_ngoId].isVerified, "NGO is not verified yet");
        require(msg.sender == ngos[_ngoId].wallet || isAuthorizedSigner[_ngoId][msg.sender], "Not authorized by NGO");
        require(_targetAmount > 0, "Target amount must be greater than zero");

        campaignCount++;
        uint256 newCampaignId = campaignCount;

        campaigns[newCampaignId] = Campaign({
            id: newCampaignId,
            ngoId: _ngoId,
            title: _title,
            description: _description,
            targetAmount: _targetAmount,
            totalDonated: 0,
            escrowBalance: 0,
            totalReleased: 0,
            isActive: true,
            exists: true
        });

        emit CampaignCreated(newCampaignId, _ngoId, _title, _targetAmount);
        return newCampaignId;
    }

    /**
     * @notice Adds a milestone with required funding allocation to a campaign
     */
    function addMilestone(
        uint256 _campaignId,
        string memory _title,
        string memory _description,
        uint256 _requiredAmount
    ) external returns (uint256) {
        Campaign storage campaign = campaigns[_campaignId];
        require(campaign.exists, "Campaign does not exist");
        require(isAuthorizedSigner[campaign.ngoId][msg.sender] || msg.sender == ngos[campaign.ngoId].wallet, "Unauthorized");
        require(_requiredAmount > 0, "Milestone amount must be > 0");

        uint256 milestoneId = campaignMilestones[_campaignId].length;

        campaignMilestones[_campaignId].push(Milestone({
            id: milestoneId,
            campaignId: _campaignId,
            title: _title,
            description: _description,
            requiredAmount: _requiredAmount,
            evidenceCID: "",
            isEvidenceSubmitted: false,
            isApproved: false,
            isReleased: false
        }));

        emit MilestoneCreated(_campaignId, milestoneId, _title, _requiredAmount);
        return milestoneId;
    }

    // ------------------------------------------------------------------------
    // DONATION & ESCROW MECHANISM
    // ------------------------------------------------------------------------

    /**
     * @notice Records an immutable donation and locks funds inside smart contract escrow
     */
    function donate(uint256 _campaignId) external payable nonReentrant returns (uint256) {
        require(msg.value > 0, "Donation amount must be greater than zero");
        Campaign storage campaign = campaigns[_campaignId];
        require(campaign.exists, "Campaign does not exist");
        require(campaign.isActive, "Campaign is not active");

        // Update campaign balances
        campaign.totalDonated += msg.value;
        campaign.escrowBalance += msg.value;

        // Record donation record
        donationCount++;
        uint256 newDonationId = donationCount;

        donations[newDonationId] = Donation({
            id: newDonationId,
            donor: msg.sender,
            campaignId: _campaignId,
            amount: msg.value,
            timestamp: block.timestamp
        });

        donorDonationIds[msg.sender].push(newDonationId);

        emit DonationReceived(newDonationId, msg.sender, _campaignId, msg.value, block.timestamp);
        return newDonationId;
    }

    // ------------------------------------------------------------------------
    // MILESTONE EVIDENCE & RELEASE REQUEST
    // ------------------------------------------------------------------------

    /**
     * @notice Submits IPFS evidence CID for a completed milestone
     */
    function submitMilestoneEvidence(
        uint256 _campaignId,
        uint256 _milestoneId,
        string memory _evidenceCID
    ) external {
        Campaign storage campaign = campaigns[_campaignId];
        require(campaign.exists, "Campaign does not exist");
        require(isAuthorizedSigner[campaign.ngoId][msg.sender] || msg.sender == ngos[campaign.ngoId].wallet, "Unauthorized");
        require(_milestoneId < campaignMilestones[_campaignId].length, "Invalid milestone index");
        require(bytes(_evidenceCID).length > 0, "Evidence CID cannot be empty");

        Milestone storage milestone = campaignMilestones[_campaignId][_milestoneId];
        require(!milestone.isReleased, "Milestone funds already released");

        milestone.evidenceCID = _evidenceCID;
        milestone.isEvidenceSubmitted = true;

        emit EvidenceSubmitted(_campaignId, _milestoneId, _evidenceCID, block.timestamp);
    }

    /**
     * @notice Requests release of milestone funds from escrow after evidence is posted
     */
    function requestMilestoneRelease(
        uint256 _campaignId,
        uint256 _milestoneId
    ) external returns (uint256) {
        Campaign storage campaign = campaigns[_campaignId];
        require(campaign.exists, "Campaign does not exist");
        require(isAuthorizedSigner[campaign.ngoId][msg.sender] || msg.sender == ngos[campaign.ngoId].wallet, "Unauthorized");
        require(_milestoneId < campaignMilestones[_campaignId].length, "Invalid milestone");

        Milestone storage milestone = campaignMilestones[_campaignId][_milestoneId];
        require(milestone.isEvidenceSubmitted, "Evidence must be submitted to IPFS first");
        require(!milestone.isReleased, "Funds already released");
        require(campaign.escrowBalance >= milestone.requiredAmount, "Insufficient escrow funds for this milestone");

        releaseRequestCount++;
        uint256 newRequestId = releaseRequestCount;

        releaseRequests[newRequestId] = ReleaseRequest({
            id: newRequestId,
            campaignId: _campaignId,
            milestoneId: _milestoneId,
            amount: milestone.requiredAmount,
            evidenceCID: milestone.evidenceCID,
            approvalCount: 0,
            isExecuted: false,
            isRejected: false,
            exists: true
        });

        emit ReleaseRequested(
            newRequestId,
            _campaignId,
            _milestoneId,
            milestone.requiredAmount,
            milestone.evidenceCID
        );

        return newRequestId;
    }

    // ------------------------------------------------------------------------
    // MULTI-SIGNATURE APPROVAL & DISBURSEMENT
    // ------------------------------------------------------------------------

    /**
     * @notice Approves a pending release request by an authorized NGO signer
     * @dev Once the required threshold of unique approvals is reached, funds are automatically released
     */
    function approveRelease(uint256 _requestId) external nonReentrant {
        ReleaseRequest storage request = releaseRequests[_requestId];
        require(request.exists, "Release request does not exist");
        require(!request.isExecuted, "Release request already executed");
        require(!request.isRejected, "Release request has been rejected");

        Campaign storage campaign = campaigns[request.campaignId];
        NGO storage ngo = ngos[campaign.ngoId];

        // Security: only designated signers for this NGO can approve
        require(isAuthorizedSigner[ngo.id][msg.sender], "Not an authorized signer for this NGO");
        require(!hasApprovedRelease[_requestId][msg.sender], "Signer has already approved this request");

        // Mark signer approval
        hasApprovedRelease[_requestId][msg.sender] = true;
        request.approvalCount++;

        emit ReleaseApproved(_requestId, msg.sender, request.approvalCount, ngo.requiredApprovals);

        // Check if multi-signature threshold is satisfied
        if (request.approvalCount >= ngo.requiredApprovals) {
            _executeRelease(_requestId);
        }
    }

    /**
     * @notice Rejects a release request with reason
     */
    function rejectRelease(uint256 _requestId, string memory _reason) external {
        ReleaseRequest storage request = releaseRequests[_requestId];
        require(request.exists, "Release request does not exist");
        require(!request.isExecuted, "Release request already executed");
        require(!request.isRejected, "Release request already rejected");

        Campaign storage campaign = campaigns[request.campaignId];
        NGO storage ngo = ngos[campaign.ngoId];
        require(isAuthorizedSigner[ngo.id][msg.sender], "Not an authorized signer");

        request.isRejected = true;
        emit ReleaseRejected(_requestId, msg.sender, _reason);
    }

    /**
     * @dev Internal function to release funds from escrow following checks-effects-interactions
     */
    function _executeRelease(uint256 _requestId) internal {
        ReleaseRequest storage request = releaseRequests[_requestId];
        Campaign storage campaign = campaigns[request.campaignId];
        NGO storage ngo = ngos[campaign.ngoId];
        Milestone storage milestone = campaignMilestones[request.campaignId][request.milestoneId];

        require(campaign.escrowBalance >= request.amount, "Insufficient escrow balance");
        require(address(this).balance >= request.amount, "Contract balance shortfall");

        // State changes first (Checks-Effects)
        request.isExecuted = true;
        milestone.isApproved = true;
        milestone.isReleased = true;
        campaign.escrowBalance -= request.amount;
        campaign.totalReleased += request.amount;

        // Interaction: transfer funds to the NGO's designated address
        (bool success, ) = ngo.wallet.call{value: request.amount}("");
        require(success, "Escrow release transfer failed");

        emit FundsReleased(
            _requestId,
            request.campaignId,
            request.milestoneId,
            ngo.wallet,
            request.amount,
            block.timestamp
        );
    }

    // ------------------------------------------------------------------------
    // VIEW HELPER FUNCTIONS
    // ------------------------------------------------------------------------

    function getCampaignMilestones(uint256 _campaignId) external view returns (Milestone[] memory) {
        return campaignMilestones[_campaignId];
    }

    function getNGOSigners(uint256 _ngoId) external view returns (address[] memory) {
        return ngos[_ngoId].signers;
    }

    function getDonorDonationIds(address _donor) external view returns (uint256[] memory) {
        return donorDonationIds[_donor];
    }

    function getContractBalance() external view returns (uint256) {
        return address(this).balance;
    }
}
