import { describe, it, expect } from "bun:test";
import {
  createLogger,
  addObservation,
  getObservations,
  generateSummary,
  getDailySummary,
  validateObservation,
  WindDirection,
  SummaryPeriod,
  type WeatherObservationInput,
} from "../src/index.ts";

describe("weather-log", () => {
  it("addObservation stores and retrieves a valid observation", () => {
    const logger = createLogger();
    const input: WeatherObservationInput = {
      temperatureC: 22.5,
      humidity: 65,
      pressureHpa: 1013,
      windSpeedKph: 15,
      windDirection: "NE" as WindDirection,
      rainfallMm: 0,
    };

    const obs = logger.addObservation(input);
    const all = logger.getObservations();

    expect(all.length).toBe(1);
    expect(all[0]?.id).toBeDefined();
    expect(all[0]?.temperatureC).toBe(22.5);
    expect(all[0]?.humidity).toBe(65);
    expect(all[0]?.windDirection).toBe("NE");
  });

  it("getObservations date range filter returns correct subset", () => {
    const logger = createLogger();
    const baseDate = new Date("2024-01-15T10:00:00Z");

    logger.addObservation({
      temperatureC: 20,
      humidity: 50,
      pressureHpa: 1000,
      windSpeedKph: 10,
      windDirection: "N" as WindDirection,
      rainfallMm: 0,
      timestamp: new Date(baseDate.getTime() - 86400000),
    });

    logger.addObservation({
      temperatureC: 25,
      humidity: 60,
      pressureHpa: 1010,
      windSpeedKph: 12,
      windDirection: "E" as WindDirection,
      rainfallMm: 0,
      timestamp: baseDate,
    });

    logger.addObservation({
      temperatureC: 18,
      humidity: 70,
      pressureHpa: 1020,
      windSpeedKph: 8,
      windDirection: "S" as WindDirection,
      rainfallMm: 0,
      timestamp: new Date(baseDate.getTime() + 86400000),
    });

    const filtered = logger.getObservations({
      from: new Date(baseDate.getTime() - 43200000),
      to: new Date(baseDate.getTime() + 43200000),
    });

    expect(filtered.length).toBe(1);
    expect(filtered[0]?.temperatureC).toBe(25);
  });

  it("generateSummary computes correct min/max/avg for temperature", () => {
    const logger = createLogger();
    const startDate = new Date("2024-01-01T00:00:00Z");
    const endDate = new Date("2024-01-31T23:59:59Z");

    logger.addObservation({
      temperatureC: 20,
      humidity: 50,
      pressureHpa: 1010,
      windSpeedKph: 10,
      windDirection: "N" as WindDirection,
      rainfallMm: 0,
      timestamp: new Date("2024-01-05T12:00:00Z"),
    });

    logger.addObservation({
      temperatureC: 30,
      humidity: 60,
      pressureHpa: 1015,
      windSpeedKph: 15,
      windDirection: "E" as WindDirection,
      rainfallMm: 5,
      timestamp: new Date("2024-01-15T12:00:00Z"),
    });

    logger.addObservation({
      temperatureC: 25,
      humidity: 55,
      pressureHpa: 1012,
      windSpeedKph: 12,
      windDirection: "S" as WindDirection,
      rainfallMm: 2,
      timestamp: new Date("2024-01-25T12:00:00Z"),
    });

    const observations = logger.getObservations();
    const summary = generateSummary(observations, SummaryPeriod.Monthly, startDate, endDate);

    expect(summary.count).toBe(3);
    expect(summary.temperature.min).toBe(20);
    expect(summary.temperature.max).toBe(30);
    expect(summary.temperature.avg).toBeCloseTo(25, 5);
    expect(summary.totalRainfallMm).toBe(7);
  });

  it("getDailySummary returns count-0 summary for date with no data", () => {
    const logger = createLogger();
    const referenceDate = new Date("2024-06-15T12:00:00Z");

    logger.addObservation({
      temperatureC: 22,
      humidity: 60,
      pressureHpa: 1013,
      windSpeedKph: 10,
      windDirection: "W" as WindDirection,
      rainfallMm: 0,
      timestamp: new Date("2024-06-10T12:00:00Z"),
    });

    const observations = logger.getObservations();
    const summary = getDailySummary(observations, referenceDate);

    expect(summary.count).toBe(0);
    expect(summary.temperature.min).toBe(0);
    expect(summary.temperature.max).toBe(0);
    expect(summary.temperature.avg).toBe(0);
    expect(summary.dominantWindDirection).toBeNull();
  });

  it("validation errors are thrown for out-of-range humidity and negative rainfall", () => {
    const invalidHumidity: WeatherObservationInput = {
      temperatureC: 20,
      humidity: 150,
      pressureHpa: 1010,
      windSpeedKph: 10,
      windDirection: "N" as WindDirection,
      rainfallMm: 0,
    };

    expect(() => addObservation(invalidHumidity)).toThrow();

    const invalidRainfall: WeatherObservationInput = {
      temperatureC: 20,
      humidity: 50,
      pressureHpa: 1010,
      windSpeedKph: 10,
      windDirection: "N" as WindDirection,
      rainfallMm: -5,
    };

    expect(() => addObservation(invalidRainfall)).toThrow();
  });
});