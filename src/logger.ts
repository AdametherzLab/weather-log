import * as path from "path";
import * as os from "os";
import * as fs from "fs";
import type {
  WeatherObservation,
  AddObservationResult,
  ValidationError,
  ValidationResult,
  WindDirection,
  LoggerConfig,
} from "./types.js";

/**
 * Generates a simple unique identifier based on timestamp and random component.
 * @returns A unique string identifier
 */
function generateId(): string {
  const timestamp = Date.now().toString(36);