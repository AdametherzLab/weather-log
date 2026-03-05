/**
 * Weather station data logger with daily summaries and trend tracking.
 * @packageDocumentation
 */

// REMOVED external import: import type { Readonly } from "bun:fs";

/**
 * Compass directions for wind measurement.
 */
export enum WindDirection {
  N = "N",
  NNE = "NNE",
  NE = "NE",
  ENE = "ENE",
  E = "E",
  ESE = "ESE",
  SE = "SE",
  SSE = "SSE",
  S = "S",
  SSW = "SSW",
  SW = "SW",
  WSW = "WSW",
  W = "W",
  WNW = "WNW",
  NW = "NW",
  NNW = "NNW",
}

/**
 * Time period for aggregating weather summaries.
 */
export enum SummaryPeriod {
  Daily = "daily",
  Weekly = "weekly",
  Monthly = "monthly",
}

/**
 * Raw sensor reading from weather station.
 */
export interface WeatherObservation {
  /** Unix timestamp in milliseconds */
  readonly timestamp: number;
  /** Temperature in Celsius */
  readonly temperature: number;
  /** Relative humidity percentage (0-100) */
  readonly humidity: number;
  /** Barometric pressure in hPa */
  readonly pressure: number;
  /** Wind speed in m/s */
  readonly windSpeed: number;
  /** Wind compass direction */
  readonly windDirection: WindDirection;
  /** Rainfall in mm */
  readonly rainfall: number;
}

/**
 * Aggregated statistics for a single metric.
 */
export interface MetricStats {
  readonly min: number;
  readonly max: number;
  readonly avg: number;
}

/**
 * Aggregated weather statistics for a time period.
 */
export interface WeatherSummary {
  /** Aggregation period type */
  readonly period: SummaryPeriod;
  /** Start of period as Unix timestamp */
  readonly startDate: number;
  /** End of period as Unix timestamp */
  readonly endDate: number;
  /** Temperature statistics (°C) */
  readonly temperature: MetricStats;
  /** Humidity statistics (%) */
  readonly humidity: MetricStats;
  /** Pressure statistics (hPa) */
  readonly pressure: MetricStats;
  /** Wind speed statistics (m/s) */
  readonly windSpeed: MetricStats;
  /** Total rainfall (mm) */
  readonly rainfall: number;
}

/**
 * In-memory storage for weather logger.
 */
export interface LoggerState {
  /** All recorded observations */
  readonly observations: ReadonlyArray<WeatherObservation>;
  /** Computed summaries by period */
  readonly summaries: ReadonlyArray<WeatherSummary>;
}

/**
 * Configuration for the weather logger.
 */
export interface LoggerConfig {
  /** Directory for persisting data */
  readonly dataDir: string;
  /** Maximum observations to keep in memory */
  readonly maxMemoryEntries: number;
  /** Auto-save interval in milliseconds */
  readonly saveInterval: number;
}

/**
 * Result of adding a new observation.
 */
export interface AddObservationResult {
  readonly success: boolean;
  readonly observation: WeatherObservation;
}

/**
 * Validation error details.
 */
export interface ValidationError {
  readonly field: string;
  readonly message: string;
}

/**
 * Result of validating an observation.
 */
export interface ValidationResult {
  readonly valid: boolean;
  readonly errors: ReadonlyArray<ValidationError>;
}