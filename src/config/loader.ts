import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { ConfigSchema, type Config } from "./schema.js";

const CONFIG_FILENAME = "docpile.config.json";

let configPath: string;
let cachedConfig: Config | null = null;

export function getConfigPath(): string {
  if (!configPath) {
    configPath = resolve(process.cwd(), CONFIG_FILENAME);
  }
  return configPath;
}

export function setConfigPath(path: string): void {
  configPath = resolve(path);
  cachedConfig = null;
}

export function loadConfig(): Config {
  if (cachedConfig) return cachedConfig;

  const path = getConfigPath();
  if (!existsSync(path)) {
    cachedConfig = ConfigSchema.parse({});
    return cachedConfig;
  }

  const raw = JSON.parse(readFileSync(path, "utf-8"));
  cachedConfig = ConfigSchema.parse(raw);
  return cachedConfig;
}

export function saveConfig(config: Config): void {
  const path = getConfigPath();
  writeFileSync(path, JSON.stringify(config, null, 2) + "\n", "utf-8");
  cachedConfig = config;
}

export function resetConfigCache(): void {
  cachedConfig = null;
}

export function createDefaultConfig(): Config {
  const config = ConfigSchema.parse({});
  saveConfig(config);
  return config;
}
