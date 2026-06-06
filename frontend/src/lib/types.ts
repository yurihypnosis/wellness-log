export interface WellnessLog {
  id: number;
  logged_at: string;
  health: number;
  emotion: number;
  memo: string | null;
  created_at: string;
  updated_at: string;
}

export interface Pagination {
  page: number;
  perPage: number;
  total: number;
  totalPages: number;
}

export interface PaginatedLogs {
  data: WellnessLog[];
  pagination: Pagination;
}
