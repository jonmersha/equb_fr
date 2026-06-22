export interface EqubMember {
  id: string;
  equbId: string;
  name: string;
  phone: string;
  isDrawn: boolean;
  drawnRound: number | null;
  kycVerified: boolean;
  bankLinked: boolean;
  hasDefaulted: boolean;
  trustScore: number;
  status: 'pending' | 'approved' | 'rejected';
}

export interface EqubPayment {
  id: number;
  round: number;
  memberId: string;
  status: 'pending' | 'approved' | 'rejected';
  transactionId: string | null;
}

export interface Equb {
  id: string;
  creatorId: string;
  name: string;
  paymentAmount: number;
  poolSize: number;
  frequency: 'daily' | 'weekly' | 'monthly';
  startDate: string;
  nextDrawDate: string | null;
  status: 'pending' | 'active' | 'completed';
  currentRound: number;
  isPrivate: boolean;
  inviteCode: string | null;
  createdAt: string;
  members: EqubMember[];
  payments: EqubPayment[];
}
