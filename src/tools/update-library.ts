import { z } from "zod";
import { eq, like, or } from "drizzle-orm";
import { getDb } from "../db/client.js";
import { libraries } from "../db/schema.js";
import { indexLibrary } from "../pipeline/indexer.js";

export const updateLibrarySchema = z.object({
  library: z.string().min(1).describe("Library name or slug to update"),
});

export async function updateLibrary(input: z.infer<typeof updateLibrarySchema>) {
  const db = getDb();

  const lib = db
    .select()
    .from(libraries)
    .where(
      or(
        eq(libraries.slug, input.library),
        eq(libraries.name, input.library),
        like(libraries.slug, `%${input.library}%`)
      )
    )
    .get();

  if (!lib) {
    return {
      content: [
        {
          type: "text" as const,
          text: `Library "${input.library}" not found.`,
        },
      ],
    };
  }

  try {
    const chunkCount = await indexLibrary(lib.slug);
    return {
      content: [
        {
          type: "text" as const,
          text: `Library "${lib.name}" updated successfully. Indexed ${chunkCount} chunks.`,
        },
      ],
    };
  } catch (err) {
    return {
      content: [
        {
          type: "text" as const,
          text: `Failed to update "${lib.name}": ${String(err)}`,
        },
      ],
      isError: true,
    };
  }
}
