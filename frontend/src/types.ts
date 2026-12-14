export interface Prediction {
  id: string; predicted_class: string; confidence: number; severity: string; status: string;
  probabilities: Record<string, number>; summary: string; timestamp: string;
  demo_mode: boolean; model_name: string; original_image: string; processed_image: string;
}
export interface HistoryRow {
  id: string; timestamp: string; thumbnail: string | null; predicted_class: string;
  confidence: number; severity: string; status: string; sample: boolean;
}
export interface Performance { label: string; note: string; results: { model: string; accuracy: number }[] }
export interface Health { status: string; demo_mode: boolean; model_name: string }
