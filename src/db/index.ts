import fs from 'fs';
import path from 'path';
import { drizzle } from 'drizzle-orm/node-postgres';
import { getTableColumns, getTableName, is, SQL } from 'drizzle-orm';
import { Pool } from 'pg';
import * as schema from './schema.ts';

declare global {
  var _postgresPool: Pool | undefined;
}

const OFFLINE_DB_DIR = path.join(process.cwd(), '.data');
const OFFLINE_DB_FILE = path.join(OFFLINE_DB_DIR, 'wms_offline_db.json');

type TableEntry = Record<string, any>;

function createPersistentLocalDb(): ReturnType<typeof drizzle<typeof schema>> {
  const schemaTables = Object.values(schema).filter((v: any) => {
    try {
      return v && typeof v === 'object' && typeof getTableName(v) === 'string';
    } catch {
      return false;
    }
  });

  const tableMetaByName = new Map<
    string,
    {
      cols: Record<string, any>;
      sqlColToProp: Map<string, string>;
      timestampProps: Set<string>;
      serialProp: string | null;
    }
  >();

  for (const tbl of schemaTables) {
    const tName = getTableName(tbl as any);
    const cols = getTableColumns(tbl as any) as Record<string, any>;
    const sqlColToProp = new Map<string, string>();
    const timestampProps = new Set<string>();
    let serialProp: string | null = null;
    for (const [prop, col] of Object.entries(cols)) {
      sqlColToProp.set(col.name, prop);
      if (col.columnType === 'PgTimestamp') timestampProps.add(prop);
      if (col.columnType === 'PgSerial') serialProp = prop;
    }
    tableMetaByName.set(tName, { cols, sqlColToProp, timestampProps, serialProp });
  }

  let tables: Record<string, TableEntry[]> = {};
  let seqs: Record<string, number> = {};

  function reviveRowDates(tName: string, row: TableEntry): TableEntry {
    const meta = tableMetaByName.get(tName);
    if (!meta) return row;
    const out: TableEntry = { ...row };
    for (const prop of meta.timestampProps) {
      if (typeof out[prop] === 'string') {
        const d = new Date(out[prop]);
        if (!Number.isNaN(d.getTime())) out[prop] = d;
      }
    }
    return out;
  }

  function loadFromDisk() {
    try {
      if (!fs.existsSync(OFFLINE_DB_FILE)) return;
      const raw = fs.readFileSync(OFFLINE_DB_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        const rawTables = parsed.tables || {};
        tables = {};
        for (const [tName, rows] of Object.entries(rawTables)) {
          if (Array.isArray(rows)) {
            tables[tName] = rows.map((r) => reviveRowDates(tName, r));
          }
        }
        seqs = parsed.seqs && typeof parsed.seqs === 'object' ? { ...parsed.seqs } : {};
      }
    } catch (err) {
      console.warn('[WMS Offline DB] Falha ao ler estado local, reiniciando:', err);
    }
  }

  function flushToDisk() {
    try {
      if (!fs.existsSync(OFFLINE_DB_DIR)) {
        fs.mkdirSync(OFFLINE_DB_DIR, { recursive: true });
      }
      const tmp = `${OFFLINE_DB_FILE}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify({ tables, seqs }, null, 2), 'utf-8');
      fs.renameSync(tmp, OFFLINE_DB_FILE);
    } catch (err) {
      console.warn('[WMS Offline DB] Falha ao persistir estado local:', err);
    }
  }

  loadFromDisk();

  function getRows(table: any): TableEntry[] {
    const tName = getTableName(table);
    if (!tables[tName]) tables[tName] = [];
    return tables[tName];
  }

  function nextSeq(tName: string): number {
    const current = seqs[tName] || 0;
    const rows = tables[tName] || [];
    let maxExisting = current;
    const meta = tableMetaByName.get(tName);
    const serialProp = meta?.serialProp || 'id';
    for (const r of rows) {
      const val = Number(r?.[serialProp]);
      if (Number.isFinite(val) && val > maxExisting) maxExisting = val;
    }
    const next = maxExisting + 1;
    seqs[tName] = next;
    return next;
  }

  function colToProp(table: any, col: any): string {
    const tName = getTableName(table);
    const meta = tableMetaByName.get(tName);
    if (meta && col?.name && meta.sqlColToProp.has(col.name)) {
      return meta.sqlColToProp.get(col.name)!;
    }
    return col?.name || '';
  }

  function extractSqlParts(node: any): any[] {
    if (!node) return [];
    if (Array.isArray(node)) return node;
    if (typeof node === 'object' && Array.isArray(node.queryChunks)) {
      const out: any[] = [];
      for (const ch of node.queryChunks) {
        if (ch && typeof ch === 'object' && Array.isArray(ch.value)) {
          out.push(ch.value.join(''));
        } else if (ch && typeof ch === 'object' && Array.isArray(ch.queryChunks)) {
          out.push(ch);
        } else {
          out.push(ch);
        }
      }
      return out;
    }
    return [node];
  }

  function matchesCondition(row: TableEntry, table: any, cond: any): boolean {
    if (!cond) return true;
    const parts = extractSqlParts(cond);
    if (parts.length === 0) return true;

    // Check if compound SQL with ' and ' or ' or '
    const strTokens = parts.filter((p) => typeof p === 'string').map((s) => s.toLowerCase());
    const hasAnd = strTokens.some((s) => s.includes(' and '));
    const hasOr = strTokens.some((s) => s.includes(' or '));
    if (hasAnd || hasOr) {
      const subSqls = parts.filter((p) => p && typeof p === 'object' && Array.isArray(p.queryChunks));
      if (subSqls.length > 0) {
        if (hasOr && !hasAnd) {
          return subSqls.some((s) => matchesCondition(row, table, s));
        }
        return subSqls.every((s) => matchesCondition(row, table, s));
      }
    }

    // Single wrapped SQL?
    if (parts.length === 1 && parts[0] && typeof parts[0] === 'object' && Array.isArray(parts[0].queryChunks)) {
      return matchesCondition(row, table, parts[0]);
    }

    // Find column + operator + value
    const colObj = parts.find((p) => p && typeof p === 'object' && p.name && p.columnType);
    if (!colObj) {
      // Check nested SQL parts (e.g., parenthesized single condition)
      const nested = parts.filter((p) => p && typeof p === 'object' && Array.isArray(p.queryChunks));
      if (nested.length > 0) {
        return nested.every((s) => matchesCondition(row, table, s));
      }
      return true;
    }

    const prop = colToProp(table, colObj);
    const rowVal = row[prop];
    const joinedStr = strTokens.join(' ').trim();

    if (joinedStr.includes('is not null')) {
      return rowVal !== null && rowVal !== undefined;
    }
    if (joinedStr.includes('is null')) {
      return rowVal === null || rowVal === undefined;
    }
    if (joinedStr.includes(' in ')) {
      const arrParam = parts.find((p) => Array.isArray(p));
      if (arrParam) {
        const list = arrParam.map((x: any) => (x && typeof x === 'object' && 'value' in x ? x.value : x));
        return list.includes(rowVal);
      }
      return false;
    }

    // Param object or literal after '=' / '<>'
    const valCandidates = parts.filter(
      (p) =>
        typeof p !== 'string' &&
        p !== colObj &&
        !(p && typeof p === 'object' && Array.isArray(p.queryChunks))
    );
    const paramObj = valCandidates[0];
    const targetVal =
      paramObj && typeof paramObj === 'object' && 'value' in paramObj ? paramObj.value : paramObj;

    if (joinedStr.includes('<>') || joinedStr.includes('!=')) {
      return rowVal !== targetVal;
    }
    if (joinedStr.includes('=')) {
      return rowVal === targetVal;
    }

    return true;
  }

  function applyOrderBy(rows: TableEntry[], table: any, orderItems: any[]): TableEntry[] {
    if (!orderItems || orderItems.length === 0) return rows;
    return [...rows].sort((a, b) => {
      for (const item of orderItems) {
        let colObj = item;
        let isDesc = false;
        if (item && typeof item === 'object' && Array.isArray(item.queryChunks)) {
          const parts = extractSqlParts(item);
          colObj = parts.find((p) => p && typeof p === 'object' && p.name);
          isDesc = parts.some((p) => typeof p === 'string' && p.toLowerCase().includes('desc'));
        }
        if (!colObj) continue;
        const prop = colToProp(table, colObj);
        const av = a[prop];
        const bv = b[prop];
        if (av === bv) continue;
        if (av === null || av === undefined) return isDesc ? 1 : -1;
        if (bv === null || bv === undefined) return isDesc ? -1 : 1;
        let cmp = 0;
        if (av instanceof Date && bv instanceof Date) {
          cmp = av.getTime() - bv.getTime();
        } else if (typeof av === 'number' && typeof bv === 'number') {
          cmp = av - bv;
        } else {
          cmp = String(av).localeCompare(String(bv));
        }
        if (cmp !== 0) return isDesc ? -cmp : cmp;
      }
      return 0;
    });
  }

  function prepareRowForInsert(table: any, rawValues: TableEntry): TableEntry {
    const tName = getTableName(table);
    const meta = tableMetaByName.get(tName);
    const row: TableEntry = { ...rawValues };
    if (meta) {
      for (const [prop, col] of Object.entries(meta.cols)) {
        if (row[prop] === undefined) {
          if (col.columnType === 'PgSerial') {
            row[prop] = nextSeq(tName);
          } else if (typeof col.defaultFn === 'function') {
            row[prop] = col.defaultFn();
          } else if (col.columnType === 'PgTimestamp' && col.hasDefault) {
            row[prop] = new Date();
          } else if (col.default !== undefined && !is(col.default, SQL)) {
            row[prop] = col.default;
          } else if (!col.notNull) {
            row[prop] = null;
          }
        }
      }
    }
    return row;
  }

  let txLock: Promise<void> = Promise.resolve();
  let insideTx = false;

  function makeExecutor() {
    return {
      select(projection?: Record<string, any>) {
        const state: {
          table: any;
          cond: any;
          orders: any[];
          limitN: number | null;
        } = { table: null, cond: null, orders: [], limitN: null };

        const run = async (): Promise<any[]> => {
          if (!state.table) return [];
          let rows = getRows(state.table).filter((r) => matchesCondition(r, state.table, state.cond));
          if (projection) {
            const countKeys = Object.entries(projection).filter(([, v]) => {
              if (!v || typeof v !== 'object' || !Array.isArray(v.queryChunks)) return false;
              const str = JSON.stringify(v.queryChunks).toLowerCase();
              return str.includes('count(');
            });
            if (countKeys.length > 0) {
              const out: Record<string, any> = {};
              for (const [k] of countKeys) out[k] = rows.length;
              return [out];
            }
          }
          if (state.orders.length > 0) {
            rows = applyOrderBy(rows, state.table, state.orders);
          }
          if (state.limitN !== null) {
            rows = rows.slice(0, state.limitN);
          }
          return rows.map((r) => ({ ...r }));
        };

        const builder: any = {
          from(tbl: any) {
            state.table = tbl;
            return builder;
          },
          where(cond: any) {
            state.cond = cond;
            return builder;
          },
          orderBy(...cols: any[]) {
            state.orders = cols;
            return builder;
          },
          limit(n: number) {
            state.limitN = n;
            return builder;
          },
          for() {
            return builder;
          },
          then(onFulfilled: any, onRejected: any) {
            return run().then(onFulfilled, onRejected);
          },
          catch(onRejected: any) {
            return run().catch(onRejected);
          },
          finally(onFinally: any) {
            return run().finally(onFinally);
          },
        };
        return builder;
      },

      insert(table: any) {
        let valuesList: TableEntry[] = [];
        let conflictCfg: { target: any; set: TableEntry } | null = null;

        const run = async (): Promise<any[]> => {
          const tName = getTableName(table);
          const rows = getRows(table);
          const meta = tableMetaByName.get(tName);
          const returned: TableEntry[] = [];

          for (const raw of valuesList) {
            if (conflictCfg) {
              const targets = Array.isArray(conflictCfg.target)
                ? conflictCfg.target
                : [conflictCfg.target];
              const match = rows.find((existing) =>
                targets.every((tCol) => {
                  const prop = colToProp(table, tCol);
                  return existing[prop] === raw[prop];
                })
              );
              if (match) {
                for (const [k, v] of Object.entries(conflictCfg.set || {})) {
                  if (v !== undefined) match[k] = v;
                }
                if (meta?.cols['updatedAt'] && conflictCfg.set?.updatedAt === undefined) {
                  match['updatedAt'] = new Date();
                }
                returned.push({ ...match });
                continue;
              }
            }

            const prepared = prepareRowForInsert(table, raw);
            rows.push(prepared);
            returned.push({ ...prepared });
          }

          if (!insideTx) flushToDisk();
          return returned;
        };

        const builder: any = {
          values(vals: TableEntry | TableEntry[]) {
            valuesList = Array.isArray(vals) ? vals : [vals];
            return builder;
          },
          onConflictDoUpdate(cfg: { target: any; set: TableEntry }) {
            conflictCfg = cfg;
            return builder;
          },
          returning() {
            return builder;
          },
          then(onFulfilled: any, onRejected: any) {
            return run().then(onFulfilled, onRejected);
          },
          catch(onRejected: any) {
            return run().catch(onRejected);
          },
          finally(onFinally: any) {
            return run().finally(onFinally);
          },
        };
        return builder;
      },

      update(table: any) {
        let patch: TableEntry = {};
        let cond: any = null;

        const run = async (): Promise<any[]> => {
          const rows = getRows(table);
          const updated: TableEntry[] = [];
          for (const r of rows) {
            if (matchesCondition(r, table, cond)) {
              for (const [k, v] of Object.entries(patch)) {
                if (v !== undefined) r[k] = v;
              }
              updated.push({ ...r });
            }
          }
          if (!insideTx && updated.length > 0) flushToDisk();
          return updated;
        };

        const builder: any = {
          set(vals: TableEntry) {
            patch = vals || {};
            return builder;
          },
          where(c: any) {
            cond = c;
            return builder;
          },
          returning() {
            return builder;
          },
          then(onFulfilled: any, onRejected: any) {
            return run().then(onFulfilled, onRejected);
          },
          catch(onRejected: any) {
            return run().catch(onRejected);
          },
          finally(onFinally: any) {
            return run().finally(onFinally);
          },
        };
        return builder;
      },

      delete(table: any) {
        let cond: any = null;

        const run = async (): Promise<any[]> => {
          const tName = getTableName(table);
          const rows = getRows(table);
          const deleted: TableEntry[] = [];
          const kept: TableEntry[] = [];
          for (const r of rows) {
            if (matchesCondition(r, table, cond)) {
              deleted.push({ ...r });
            } else {
              kept.push(r);
            }
          }
          tables[tName] = kept;
          if (!insideTx && deleted.length > 0) flushToDisk();
          return deleted;
        };

        const builder: any = {
          where(c: any) {
            cond = c;
            return builder;
          },
          returning() {
            return builder;
          },
          then(onFulfilled: any, onRejected: any) {
            return run().then(onFulfilled, onRejected);
          },
          catch(onRejected: any) {
            return run().catch(onRejected);
          },
          finally(onFinally: any) {
            return run().finally(onFinally);
          },
        };
        return builder;
      },

      async transaction<T>(cb: (tx: any) => Promise<T>): Promise<T> {
        if (insideTx) {
          return cb(makeExecutor());
        }
        let release!: () => void;
        const prev = txLock;
        txLock = new Promise<void>((res) => {
          release = res;
        });
        await prev;

        const snapshotTables = JSON.stringify(tables);
        const snapshotSeqs = JSON.stringify(seqs);
        insideTx = true;
        try {
          const res = await cb(makeExecutor());
          flushToDisk();
          return res;
        } catch (err) {
          try {
            const parsedTables = JSON.parse(snapshotTables);
            const restored: Record<string, TableEntry[]> = {};
            for (const [tName, rows] of Object.entries(parsedTables)) {
              restored[tName] = Array.isArray(rows)
                ? rows.map((r) => reviveRowDates(tName, r))
                : [];
            }
            tables = restored;
            seqs = JSON.parse(snapshotSeqs);
          } catch {
            // ignore rollback restore error
          }
          throw err;
        } finally {
          insideTx = false;
          release();
        }
      },
    };
  }

  return makeExecutor() as unknown as ReturnType<typeof drizzle<typeof schema>>;
}

export const createPool = (): Pool => {
  if (!global._postgresPool) {
    if (!process.env['SQL_HOST'] && !process.env['DATABASE_URL']) {
      global._postgresPool = {
        query: async () => ({ rows: [] }),
        connect: async () => ({
          query: async () => ({ rows: [] }),
          release: () => {},
        }),
        on: () => {},
      } as unknown as Pool;
      return global._postgresPool;
    }

    global._postgresPool = new Pool({
      host: process.env['SQL_HOST'],
      user: process.env['SQL_USER'],
      password: process.env['SQL_PASSWORD'],
      database: process.env['SQL_DB_NAME'],
      max: 10,
      connectionTimeoutMillis: 15000,
    });

    global._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return global._postgresPool;
};

const pool = createPool();
let db: ReturnType<typeof drizzle<typeof schema>>;

try {
  if (!process.env['SQL_HOST'] && !process.env['DATABASE_URL']) {
    throw new Error('SQL_HOST not configured');
  }
  db = drizzle(pool, { schema });
} catch {
  console.warn('[AI Studio] Cloud SQL não configurado — usando motor local persistente (.data/wms_offline_db.json)');
  db = createPersistentLocalDb();
}

export { db, pool };
