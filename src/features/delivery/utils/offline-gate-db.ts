import type { GateManifest } from '@/features/delivery/api/delivery-api';

const DB_NAME = 'showpass-gate-scanner';
const DB_VERSION = 1;
const STORE_MANIFEST = 'manifests';
const STORE_QUEUE = 'scan_queue';

export interface QueuedGateScan {
  clientScanId: string;
  showtimeId: string;
  qrPayload: string;
  scannedAt: string;
}

function openGateDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_MANIFEST)) {
        db.createObjectStore(STORE_MANIFEST, { keyPath: 'eventId' });
      }
      if (!db.objectStoreNames.contains(STORE_QUEUE)) {
        db.createObjectStore(STORE_QUEUE, { keyPath: 'clientScanId' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function saveManifestOffline(manifest: GateManifest): Promise<void> {
  const db = await openGateDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MANIFEST, 'readwrite');
    tx.objectStore(STORE_MANIFEST).put(manifest);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function loadManifestOffline(eventId: string): Promise<GateManifest | null> {
  const db = await openGateDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MANIFEST, 'readonly');
    const req = tx.objectStore(STORE_MANIFEST).get(eventId);
    req.onsuccess = () => resolve((req.result as GateManifest | undefined) ?? null);
    req.onerror = () => reject(req.error);
  });
}

export async function queueOfflineScan(scan: QueuedGateScan): Promise<void> {
  const db = await openGateDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_QUEUE, 'readwrite');
    tx.objectStore(STORE_QUEUE).put(scan);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listQueuedOfflineScans(): Promise<QueuedGateScan[]> {
  const db = await openGateDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_QUEUE, 'readonly');
    const req = tx.objectStore(STORE_QUEUE).getAll();
    req.onsuccess = () => resolve((req.result as QueuedGateScan[]) ?? []);
    req.onerror = () => reject(req.error);
  });
}

export async function clearQueuedOfflineScans(ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = await openGateDb();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_QUEUE, 'readwrite');
    const store = tx.objectStore(STORE_QUEUE);
    for (const id of ids) store.delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}
