import { algoliasearch } from "algoliasearch";

const required = (name: string) => {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
};

export const algoliaIndexName =
  process.env.NEXT_PUBLIC_ALGOLIA_INDEX_NAME ?? "medguard_drugs";

export function getAlgoliaSearchClient() {
  return algoliasearch(
    required("NEXT_PUBLIC_ALGOLIA_APP_ID"),
    required("NEXT_PUBLIC_ALGOLIA_SEARCH_KEY"),
  );
}

export function getAlgoliaAdminClient() {
  return algoliasearch(required("ALGOLIA_APP_ID"), required("ALGOLIA_ADMIN_KEY"));
}
