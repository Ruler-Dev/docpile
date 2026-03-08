export interface FetchedDoc {
  title: string;
  content: string;
  sourceUrl?: string;
  section?: string;
}

export interface FetchResult {
  docs: FetchedDoc[];
  source: "scraped" | "github";
}

export interface LibrarySearchResult {
  id: string;
  name: string;
  slug: string;
  description?: string;
  version?: string;
}

export interface Fetcher {
  searchLibraries(query: string): Promise<LibrarySearchResult[]>;
  fetchDocs(libraryId: string): Promise<FetchedDoc[]>;
}
