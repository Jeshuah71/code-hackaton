import { loadEnvConfig } from "@next/env";
import { getAlgoliaAdminClient, algoliaIndexName } from "../lib/algolia";
import { drugs } from "../lib/seed-data";

loadEnvConfig(process.cwd());

async function seedAlgolia() {
  const client = getAlgoliaAdminClient();
  const objects = drugs.map(({ id, name, genericName, brandNames, category, isOTC }) => ({
    objectID: id,
    name,
    genericName,
    brandNames,
    category,
    isOTC,
  }));

  await client.setSettings({
    indexName: algoliaIndexName,
    indexSettings: {
      searchableAttributes: ["name", "genericName", "brandNames"],
      customRanking: ["asc(isOTC)"],
      typoTolerance: true,
    },
  });

  await client.clearObjects({ indexName: algoliaIndexName });
  await client.saveObjects({
    indexName: algoliaIndexName,
    objects,
    waitForTasks: true,
  });

  console.log(`Indexed ${objects.length} drugs into ${algoliaIndexName}.`);
}

seedAlgolia().catch((error) => {
  console.error(error);
  process.exit(1);
});
