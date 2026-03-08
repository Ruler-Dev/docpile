import { z } from "zod";

export const LibraryConfigSchema = z.object({
  name: z.string().min(1),
  slug: z.string().min(1),
  version: z.string().optional(),
  docUrl: z.string().url().optional(),
});

export const SettingsSchema = z.object({
  dbPath: z.string().default("./data/docpile.db"),
  updateIntervalHours: z.number().int().positive().default(24),
  maxChunkTokens: z.number().int().positive().default(1500),
  httpPort: z.number().int().positive().default(3777),
  rateLimitPerMinute: z.number().int().positive().default(30),
});

export const ConfigSchema = z.object({
  libraries: z.array(LibraryConfigSchema).default([]),
  settings: SettingsSchema.default({}),
});

export type LibraryConfig = z.infer<typeof LibraryConfigSchema>;
export type Settings = z.infer<typeof SettingsSchema>;
export type Config = z.infer<typeof ConfigSchema>;
