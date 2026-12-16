import { neon, type NeonQueryFunction } from "@neondatabase/serverless";

let client: NeonQueryFunction<false, false> | null = null;

export const hasDb = () => Boolean(process.env.DATABASE_URL);

export function db() {
  client ??= neon(process.env.DATABASE_URL!);
  return client;
}
