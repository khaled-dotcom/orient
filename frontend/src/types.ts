export interface User {
  id: number;
  username: string;
  email: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  created_at: string;
}

export interface Vehicle {
  id: number;
  owner_id: number;
  brand: string;
  model: string;
  year: number;
  vin: string;
  created_at: string;
}

export interface Claim {
  id: number;
  customer_id: number;
  vehicle_id: number;
  policy_number: string;
  claim_amount: number;
  previous_claims: number;
  policy_age_days: number;
  accident_type: string;
  police_report: boolean;
  photos_attached: boolean;
  accident_at: string | null;
  description: string | null;
  status: string;
  created_at: string;
  customer?: Customer;
  vehicle?: Vehicle;
}

export interface ClaimInput {
  customer_id: number;
  vehicle_id: number;
  policy_number: string;
  claim_amount: number;
  previous_claims: number;
  policy_age_days: number;
  accident_type: string;
  police_report: boolean;
  photos_attached: boolean;
  accident_at?: string;
  description?: string;
}

export interface Analysis {
  id: number;
  claim_id: number;
  risk_score: number;
  risk_level: "low" | "medium" | "high";
  recommendation: string;
  reasons: string[];
  created_at: string;
}
