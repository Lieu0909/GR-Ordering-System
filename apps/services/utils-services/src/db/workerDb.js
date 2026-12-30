import { AsyncLocalStorage } from "node:async_hooks";

const workerClientStorage = new AsyncLocalStorage();

export function runWithWorkerClient(client, work) {
  return workerClientStorage.run(client, work);
}

function currentClient() {
  const client = workerClientStorage.getStore();
  if (!client) {
    throw new Error("No database client is bound to this Worker request");
  }
  return client;
}

// Pool-compatible facade: existing models call db.query() and db.connect().
// Each Worker request binds one pg Client; Hyperdrive owns the real pool.
export function createWorkerDb() {
  return {
    async query(...args) {
      return currentClient().query(...args);
    },
    async connect() {
      const client = currentClient();
      return {
        query(...args) {
          return client.query(...args);
        },
        release() {},
      };
    },
  };
}
