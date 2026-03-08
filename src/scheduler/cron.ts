import cron from "node-cron";
import { getDb } from "../db/client.js";
import { libraries } from "../db/schema.js";
import { indexLibrary } from "../pipeline/indexer.js";
import { logger } from "../utils/logger.js";

let task: cron.ScheduledTask | null = null;

export function startScheduler(intervalHours: number): void {
  if (task) {
    task.stop();
  }

  // Run every N hours
  const cronExpr = `0 */${intervalHours} * * *`;

  task = cron.schedule(cronExpr, async () => {
    logger.info("Scheduled update starting");

    const db = getDb();
    const allLibs = db.select().from(libraries).all();

    for (const lib of allLibs) {
      try {
        const count = await indexLibrary(lib.slug);
        logger.info("Scheduled update complete", { library: lib.slug, chunks: count });
      } catch (err) {
        logger.error("Scheduled update failed", { library: lib.slug, error: String(err) });
      }
    }
  });

  logger.info("Scheduler started", { intervalHours, cron: cronExpr });
}

export function stopScheduler(): void {
  if (task) {
    task.stop();
    task = null;
    logger.info("Scheduler stopped");
  }
}
