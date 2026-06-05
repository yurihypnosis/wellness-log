export interface WellnessLog {
  id: number;
  logged_at: string;
  health: number;
  emotion: number;
  memo: string | null;
  created_at: string;
  updated_at: string;
}
