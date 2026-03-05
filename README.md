# weather-log

[![CI](https://github.com/AdametherzLab/weather-log/actions/workflows/ci.yml/badge.svg)](https://github.com/AdametherzLab/weather-log/actions) [![TypeScript](https://img.shields.io/badge/TypeScript-strict-blue)](https://www.typescriptlang.org/) [![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## 🌦️ Your Personal Weather Station Data Logger

A blazing-fast, zero-dependency TypeScript library for recording weather station data, generating daily/weekly/monthly summaries, and tracking trends over time. Built for home automation enthusiasts and weather geeks who want full control over their data without cloud dependencies.

## Features

- **📡 Multi-metric capture** — Record temperature, humidity, pressure, wind speed, wind direction, and rainfall in one clean observation
- **📊 Smart summaries** — Automatic min/max/average calculations for daily, weekly, and monthly periods
- **🔒 Strict validation** — Built-in input validation with descriptive error messages keeps your data clean
- **💾 Persistent storage** — Save and load your weather data to/from JSON files with zero setup
- **⚡ Zero dependencies** — Pure TypeScript with Node.js/Bun built-ins — no bloat, no surprises

## Installation

```bash
# npm
npm install @adametherzlab/weather-log

# or with bun
bun add @adametherzlab/weather-log
```

## Quick Start

```typescript
// REMOVED external import: import { createLogger, addObservation, getDailySummary, SummaryPeriod } from "@adametherzlab/weather-log";

const logger = createLogger();

// Add some weather data
addObservation(logger, {
  timestamp: new Date(),
  temperature: 22.5,      // Celsius
  humidity: 65,           // Percentage 0-100
  pressure: 1013.25,      // hPa
  windSpeed: 12.3,        // km/h
  windDirection: "NW",    // Cardinal direction
  rainfall: 0.0,          // mm
});

// Get today's summary
const summary = getDailySummary(getObservations(logger));
console.log(`Today's avg temp: ${summary?.metrics.temperature.avg}°C`);
```

## API Reference

### Types & Enums

#### `WindDirection`
Compass directions for wind measurement. Values: `"N" | "NE" | "E" | "SE" | "S" | "SW" | "W" | "NW"`

#### `SummaryPeriod`
Time period for aggregating weather summaries. Values: `"daily" | "weekly" | "monthly"`

#### `WeatherObservation`
```typescript
interface WeatherObservation {
  readonly timestamp: Date;
  readonly temperature: number;    // Celsius, typically -50 to 60
  readonly humidity: number;       // Percentage, 0-100
  readonly pressure: number;       // hPa, typically 800-1200
  readonly windSpeed: number;      // km/h, 0+
  readonly windDirection: WindDirection;
  readonly rainfall: number;       // mm, cumulative
}
```

#### `MetricStats`
```typescript
interface MetricStats {
  readonly min: number;
  readonly max: number;
  readonly avg: number;
  readonly count: number;
}
```

#### `WeatherSummary`
```typescript
interface WeatherSummary {
  readonly period: SummaryPeriod;
  readonly startDate: Date;
  readonly endDate: Date;
  readonly metrics: {
    readonly temperature: MetricStats;
    readonly humidity: MetricStats;
    readonly pressure: MetricStats;
    readonly windSpeed: MetricStats;
    readonly rainfall: MetricStats;
  };
}
```

#### `LoggerConfig`
```typescript
interface LoggerConfig {
  readonly dataDir: string;           // Directory for data files
  readonly maxObservations?: number; // Max observations to store in memory
}
```

### Core Functions

#### `createLogger(config?: LoggerConfig): LoggerState`
```typescript
// Default config uses ~/.weather-log
const logger = createLogger();

// Custom data directory
const logger = createLogger({ dataDir: "./my-weather-data" });
```

#### `addObservation(state: LoggerState, observation: WeatherObservation): AddObservationResult`
```typescript
const result = addObservation(logger, {
  timestamp: new Date(),
  temperature: 18.5,
  humidity: 72,
  pressure: 1015.0,
  windSpeed: 8.5,
  windDirection: "SW",
  rainfall: 2.3,
});

if (result.success) {
  console.log("Observation recorded!");
}
```

#### `getObservations(state: LoggerState): readonly WeatherObservation[]`
```typescript
const observations = getObservations(logger);
console.log(`Total observations: ${observations.length}`);
```

#### `getState(state: LoggerState): LoggerState`
```typescript
const currentState = getState(logger);
```

#### `load(config: LoggerConfig): LoggerState`
```typescript
const logger = load({ dataDir: "./weather-data" });
```

#### `save(state: LoggerState): void`
```typescript
save(logger); // Writes to dataDir/weather-data.json
```

#### `validateObservation(observation: unknown): ValidationResult`
```typescript
const result = validateObservation({
  temperature: 25,
  humidity: 50,
  // ... other required fields
});

if (!result.valid) {
  console.error(result.errors);
}
```

### Summary Functions

#### `generateSummary(observations: readonly WeatherObservation[], period: SummaryPeriod): WeatherSummary | null`
```typescript
const weekly = generateSummary(observations, SummaryPeriod.Weekly);
console.log(`Weekly avg humidity: ${weekly?.metrics.humidity.avg}%`);
```

#### `getDailySummary(observations: readonly WeatherObservation | null`
Get[]): WeatherSummary a daily summary for observations within the last 24 hours.

```typescript
const daily = getDailySummary(observations);
if (daily) {
  console.log(`Min temp today: ${daily.metrics.temperature.min}°C`);
}
```

#### `getWeeklySummary(observations: readonly WeatherObservation[]): WeatherSummary | null`
```typescript
const weekly = getWeeklySummary(observations);
console.log(`Total rainfall this week: ${weekly?.metrics.rainfall.max}mm`);
```

#### `getMonthlySummary(observations: readonly WeatherObservation[]): WeatherSummary | null`
```typescript
const monthly = getMonthlySummary(observations);
console.log(`Avg pressure this month: ${monthly?.metrics.pressure.avg} hPa`);
```

## Advanced Usage

Real-world scenario: build a simple CLI weather dashboard that records observations and shows trends.

```typescript
// REMOVED external import: import { createLogger, addObservation, getObservations, load, save, generateSummary, SummaryPeriod } from "@adametherzlab/weather-log";
import * as fs from "fs";
import * as path from "path";
import * as os from "os";

// Load existing data or create new logger
const config = { dataDir: path.join(os.homedir(), ".weather-log") };
let logger: LoggerState;

if (fs.existsSync(path.join(config.dataDir, "weather-data.json"))) {
  logger = load(config);
  console.log("Loaded existing weather data.");
} else {
  logger = createLogger(config);
  console.log("Created new weather logger.");
}

// Record a batch of observations from your sensors
const sensors = {
  temperature: 21.3,
  humidity: 58,
  pressure: 1012.8,
  windSpeed: 6.7,
  windDirection: "N" as const,
  rainfall: 0,
};

const result = addObservation(logger, {
  timestamp: new Date(),
  ...sensors,
});

if (result.success) {
  // Persist immediately after adding
  save(logger);
  
  // Generate weekly report
  const observations = getObservations(logger);
  const weekly = generateSummary(observations, SummaryPeriod.Weekly);
  
  if (weekly) {
    console.log(`
📅 Weekly Weather Report
========================
🌡️  Temperature: ${weekly.metrics.temperature.min}°C - ${weekly.metrics.temperature.max}°C (avg ${weekly.metrics.temperature.avg}°C)
💧 Humidity: ${weekly.metrics.humidity.min}% - ${weekly.metrics.humidity.max}% (avg ${weekly.metrics.humidity.avg}%)
📊 Pressure: ${weekly.metrics.pressure.min} - ${weekly.metrics.pressure.max} hPa (avg ${weekly.metrics.pressure.avg})
🌬️  Wind: ${weekly.metrics.windSpeed.min} - ${weekly.metrics.windSpeed.max} km/h
🌧️  Rainfall: ${weekly.metrics.rainfall.max}mm total
    `);
  }
}
```

## Validation Rules

- **temperature**: Required number, must be between -60°C and 60°C
- **humidity**: Required number, must be 0-100 (percentage)
- **pressure**: Required number, must be between 800 and 1200 hPa
- **windSpeed**: Required number, must be 0 or greater
- **windDirection**: Required, must be a valid compass direction (N, NE, E, SE, S, SW, W, NW)
- **rainfall**: Required number, must be 0 or greater
- **timestamp**: Required Date object

## Running Tests

```bash
# Run the test suite
npm test

# Or with bun
bun test

# Run with coverage
npm test -- --coverage
```

## Building

```bash
# Compile TypeScript to JavaScript
npm run build

# Type-check without building
npm run typecheck
```

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md)

## License

MIT (c) [AdametherzLab](https://github.com/AdametherzLab)