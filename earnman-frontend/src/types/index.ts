export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  location: string;
  balance: number;
  rating: number;
  total_ratings: number;
  created_at: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface Task {
  id: number;
  title: string;
  description: string;
  category: string;
  location: string;
  budget: number;
  commission_rate: number;
  status: string;
  poster_id: number;
  poster_name: string | null;
  worker_id: number | null;
  worker_name: string | null;
  created_at: string;
  completed_at: string | null;
}

export interface MarketplaceItem {
  id: number;
  title: string;
  description: string;
  category: string;
  price: number;
  condition: string;
  image_url: string | null;
  seller_id: number;
  seller_name: string | null;
  buyer_id: number | null;
  status: string;
  created_at: string;
}

export interface Payment {
  id: number;
  task_id: number | null;
  item_id: number | null;
  payer_id: number;
  payee_id: number;
  amount: number;
  commission: number;
  net_amount: number;
  payment_type: string;
  status: string;
  created_at: string;
}

export interface Dashboard {
  user: User;
  tasks_posted: number;
  tasks_accepted: number;
  tasks_completed: number;
  items_listed: number;
  items_sold: number;
  total_earned: number;
  total_spent: number;
}
