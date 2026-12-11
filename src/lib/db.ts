import mysql, { type Pool, type ResultSetHeader, type RowDataPacket } from "mysql2/promise";

declare global {
  var __lushMysqlPool: Pool | undefined;
}

export function hasDatabaseEnv(): boolean {
  if (process.env.DATABASE_URL?.trim()) return true;
  return Boolean(
    process.env.DB_HOST?.trim() &&
      process.env.DB_USER?.trim() &&
      process.env.DB_PASSWORD !== undefined &&
      process.env.DB_NAME?.trim(),
  );
}

export function getDbPool(): Pool {
  if (globalThis.__lushMysqlPool) {
    return globalThis.__lushMysqlPool;
  }

  const uri = process.env.DATABASE_URL?.trim();
  const pool = uri
    ? mysql.createPool({
        uri,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        charset: "utf8mb4",
      })
    : mysql.createPool({
        host: process.env.DB_HOST?.trim() || "localhost",
        port: Number(process.env.DB_PORT || 3306),
        user: process.env.DB_USER?.trim(),
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME?.trim(),
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        charset: "utf8mb4",
      });

  globalThis.__lushMysqlPool = pool;
  return pool;
}

export type SqlParam = string | number | boolean | null | Date | Buffer;

export async function queryRows<T = Record<string, unknown>>(
  sql: string,
  params: SqlParam[] = [],
): Promise<T[]> {
  const pool = getDbPool();
  const [rows] = await pool.query<RowDataPacket[]>(sql, params);
  return rows as unknown as T[];
}

export async function executeSql(
  sql: string,
  params: SqlParam[] = [],
): Promise<ResultSetHeader> {
  const pool = getDbPool();
  const [result] = await pool.execute<ResultSetHeader>(sql, params);
  return result;
}

export function parseJsonField<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined) return fallback;
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as T;
    } catch {
      return fallback;
    }
  }
  return value as T;
}

export function toMysqlDatetime(input?: Date | string | null): string {
  const d = input ? new Date(input) : new Date();
  const safe = Number.isNaN(d.getTime()) ? new Date() : d;
  return safe.toISOString().slice(0, 23).replace("T", " ");
}
