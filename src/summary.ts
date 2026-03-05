import type { WeatherObservation, WeatherSummary, SummaryPeriod, MetricStats } from "./types";

/**
 * Compute statistics (min, max, average) for a numeric array.
 * @param values - Array of numeric values
 * @returns MetricStats object with min, max, and avg
 * @throws {Error} If values array is empty
 */
function computeStats(values: readonly number[]): MetricStats {
  if (values.length === 0) {
    throw new Error("Cannot compute statistics for empty array");
  }

  const min = Math.min(...values);
  const max = Math.max(...values);
  const avg = values.reduce((sum, v) => sum + v, 0) / values.length;

  return { min, max, avg };
}

/**
 * Generate a weather summary from observations for a given period.
 * Computes min/max/avg for temperature, humidity, pressure, wind speed,
 * total rainfall.
 * @param observations - Array of weather observations to summarize
 * @param period - The summary period (daily, weekly, or monthly)
 * @returns WeatherSummary with computed statistics, or null if no observations provided
 * @example
 * const summary = generateSummary(observations, SummaryPeriod.Daily);
 */
export function generateSummary(
  observations: readonly WeatherObservation[],
  period: SummaryPeriod
): WeatherSummary | null {
  if (observations.length === 0) {
    return null;
  }

  const timestamps = observations.map((o) => o.timestamp);
  const startDate = Math.min(...timestamps);
  const endDate = Math.max(...timestamps);

  const temperatures = observations.map((o) => o.temperature);
  const humidities = observations.map((o) => o.humidity);
  const pressures = observations.map((o) => o.pressure);
  const windSpeeds = observations.map((o) => o.windSpeed);
  const rainfalls = observations.map((o) => o.rainfall);

  return {
    period,
    startDate,
    endDate,
    temperature: computeStats(temperatures),
    humidity: computeStats(humidities),
    pressure: computeStats(pressures),
    windSpeed: computeStats(windSpeeds),
    rainfall: rainfalls.reduce((sum, r) => sum + r, 0),
  };
}

/**
 * Get a daily summary for observations within the current day.
 * Filters observations to those within the last 24 hours.
 * @param observations - Array of weather observations
 * @returns Daily WeatherSummary or null if no observations in range
 * @example
 * const daily = getDailySummary(allObservations);
 */
export function getDailySummary(
  observations: readonly WeatherObservation[]
): WeatherSummary | null {
  const now = Date.now();
  const dayMs = 24 * 60 * 60 * 1000;
  const startOfDay = now - dayMs;

  const filtered = observations.filter((o) => o.timestamp >= startOfDay);

  if (filtered.length === 0) {
    return null;
  }

  return generateSummary(filtered, SummaryPeriod.Daily);
}

/**
 * Get a weekly summary for observations within the last 7 days.
 * Filters observations to those within the last week.
 * @param observations - Array of weather observations
 * @returns Weekly WeatherSummary or null if no observations in range
 * @example
 * const weekly = getWeeklySummary(allObservations);
 */
export function getWeeklySummary(
  observations: readonly WeatherObservation[]
): WeatherSummary | null {
  const now = Date.now();
  const weekMs = 7 * 24 * 60 * 60 * 1000;
  const startOfWeek = now - weekMs;

  const filtered = observations.filter((o) => o.timestamp >= startOfWeek);

  if (filtered.length === 0) {
    return null;
  }

  return generateSummary(filtered, SummaryPeriod.Weekly);
}

/**
 * Get a monthly summary for observations within the last 30 days.
 * Filters observations to those within the last month.
 * @param observations - Array of weather observations
 * @returns Monthly WeatherSummary or null if no observations in range
 * @example
 * const monthly = getMonthlySummary(allObservations);
 */
export function getMonthlySummary(
  observations: readonly WeatherObservation[]
): WeatherSummary | null {
  const now = Date.now();
  const monthMs = 30 * 24 * 60 * 60 * 1000;
  const startOfMonth = now - monthMs;

  const filtered = observations.filter((o) => o.timestamp >= startOfMonth);

  if (filtered.length === 0) {
    return null;
  }

  return generateSummary(filtered, SummaryPeriod.Monthly);
}