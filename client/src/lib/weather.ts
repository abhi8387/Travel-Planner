export interface DayForecast {
  date: string; // YYYY-MM-DD
  tempMin: number;
  tempMax: number;
  icon: string;
  description: string;
  isRainy: boolean;
}
