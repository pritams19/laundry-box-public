// src/types/db.types.ts
export type DbExecutor = {
    query: (sql: string, params?: any[]) => Promise<any>;
};
