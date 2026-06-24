import initSqlJs, { Database as SqlJsDatabase } from 'sql.js';
import fs from 'fs';
import path from 'path';
import { config } from '../config';

export interface RunResult {
  lastInsertRowid: number;
  changes: number;
}

export interface Statement {
  run(...params: (string | number | null)[]): RunResult;
  get<T = Record<string, unknown>>(...params: (string | number | null)[]): T | undefined;
  all<T = Record<string, unknown>>(...params: (string | number | null)[]): T[];
}

export interface Database {
  prepare(sql: string): Statement;
  exec(sql: string): void;
  transaction<T>(fn: () => T): () => T;
  pragma(key: string, value?: string): void;
  close(): void;
}

let db: Database | null = null;
let sqlJsDb: SqlJsDatabase | null = null;
let dbFilePath: string = '';
let inTransaction = false;

function persist(): void {
  if (sqlJsDb && dbFilePath && !inTransaction) {
    const data = sqlJsDb.export();
    fs.writeFileSync(dbFilePath, Buffer.from(data));
  }
}

function createWrapper(database: SqlJsDatabase): Database {
  return {
    prepare(sql: string): Statement {
      return {
        run(...params: (string | number | null)[]): RunResult {
          database.run(sql, params);
          const changes = database.getRowsModified();
          const idResult = database.exec('SELECT last_insert_rowid() as id');
          const lastInsertRowid = (idResult[0]?.values[0]?.[0] as number) ?? 0;
          persist();
          return { lastInsertRowid, changes };
        },
        get<T = Record<string, unknown>>(...params: (string | number | null)[]): T | undefined {
          const stmt = database.prepare(sql);
          try {
            stmt.bind(params);
            if (stmt.step()) {
              return stmt.getAsObject() as T;
            }
            return undefined;
          } finally {
            stmt.free();
          }
        },
        all<T = Record<string, unknown>>(...params: (string | number | null)[]): T[] {
          const stmt = database.prepare(sql);
          const results: T[] = [];
          try {
            stmt.bind(params);
            while (stmt.step()) {
              results.push(stmt.getAsObject() as T);
            }
          } finally {
            stmt.free();
          }
          return results;
        },
      };
    },
    exec(sql: string): void {
      database.run(sql);
      persist();
    },
    transaction<T>(fn: () => T): () => T {
      return () => {
        inTransaction = true;
        try {
          database.run('BEGIN TRANSACTION');
          const result = fn();
          database.run('COMMIT');
          inTransaction = false;
          persist();
          return result;
        } catch (e) {
          try {
            database.run('ROLLBACK');
          } catch {
            // ignore rollback errors
          }
          inTransaction = false;
          throw e;
        }
      };
    },
    pragma(_key: string, _value?: string): void {
      database.run('PRAGMA foreign_keys = ON');
    },
    close(): void {
      persist();
      database.close();
    },
  };
}

export function getDb(): Database {
  if (!db) {
    throw new Error('Database not initialized. Call initDatabase() first.');
  }
  return db;
}

export async function initDatabase(dbPath?: string): Promise<Database> {
  const resolvedPath = path.resolve(dbPath || config.databasePath);
  const dir = path.dirname(resolvedPath);
  dbFilePath = resolvedPath;

  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const SQL = await initSqlJs({
    locateFile: (file) => path.join(__dirname, '../../node_modules/sql.js/dist', file),
  });
  const isNew = !fs.existsSync(resolvedPath);

  if (isNew) {
    sqlJsDb = new SQL.Database();
  } else {
    const fileBuffer = fs.readFileSync(resolvedPath);
    sqlJsDb = new SQL.Database(fileBuffer);
  }

  sqlJsDb.run('PRAGMA foreign_keys = ON');
  db = createWrapper(sqlJsDb);

  if (isNew) {
    const schema = fs.readFileSync(config.schemaPath, 'utf-8');
    db.exec(schema);
    const { seedDatabase } = await import('./seed-data');
    seedDatabase();
    persist();
  }

  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
    sqlJsDb = null;
  }
}

export async function resetDatabaseForTests(dbPath: string): Promise<Database> {
  closeDatabase();
  if (fs.existsSync(dbPath)) {
    fs.unlinkSync(dbPath);
  }
  return initDatabase(dbPath);
}
