// Environment isolation guard: staging must never point at a production
// database, and production must never point at a staging database.
// Database name is taken from the URI path; credentials are never logged.
export function databaseNameFromUri(uri: string): string {
  try {
    const path = new URL(uri).pathname.replace(/^\//, "");
    return decodeURIComponent(path.split("?")[0] ?? "");
  } catch {
    return "";
  }
}

export function assertEnvironmentIsolation(nodeEnv: string, mongodbUri: string): void {
  if (!mongodbUri) return; // fallback mode; auth endpoints return honest 503
  const db = databaseNameFromUri(mongodbUri).toLowerCase();
  if (!db) throw new Error("MONGODB_URI must include an explicit database name");
  if (nodeEnv === "staging" && /(^|[-_])prod(uction)?($|[-_])/.test(db)) {
    throw new Error("Refusing to start: staging is configured with a production database");
  }
  if (nodeEnv === "production" && /(^|[-_])(staging|stage|dev|test)($|[-_])/.test(db)) {
    throw new Error("Refusing to start: production is configured with a non-production database");
  }
  if (nodeEnv === "staging" && !/(staging|stage)/.test(db)) {
    throw new Error("Refusing to start: staging database name must contain 'staging'");
  }
}
