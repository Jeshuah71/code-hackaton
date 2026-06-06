import neo4j, { type Driver } from "neo4j-driver";

declare global {
  // eslint-disable-next-line no-var
  var neo4jDriver: Driver | undefined;
}

const required = (name: string) => {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
};

export function getNeo4jDriver() {
  if (!global.neo4jDriver) {
    global.neo4jDriver = neo4j.driver(
      required("NEO4J_URI"),
      neo4j.auth.basic(required("NEO4J_USERNAME"), required("NEO4J_PASSWORD")),
    );
  }

  return global.neo4jDriver;
}
