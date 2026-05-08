import { promises as fs } from "fs";
import path from "path";
import type { LeadRecord, StoredAudit } from "@/lib/types";

const dataDir = path.join(process.cwd(), "data");
const auditsFile = path.join(dataDir, "audits.json");
const leadsFile = path.join(dataDir, "leads.json");

async function ensureDataDir() {
  await fs.mkdir(dataDir, { recursive: true });
}

async function readJson<T>(filePath: string, fallback: T): Promise<T> {
  try {
    const file = await fs.readFile(filePath, "utf8");
    return JSON.parse(file) as T;
  } catch {
    return fallback;
  }
}

async function writeJson(filePath: string, value: unknown) {
  await ensureDataDir();
  await fs.writeFile(filePath, JSON.stringify(value, null, 2), "utf8");
}

export async function storeAudit(record: StoredAudit) {
  const audits = await readJson<Record<string, StoredAudit>>(auditsFile, {});
  audits[record.slug] = record;
  await writeJson(auditsFile, audits);
}

export async function getAudit(slug: string) {
  const audits = await readJson<Record<string, StoredAudit>>(auditsFile, {});
  return audits[slug] ?? null;
}

export async function storeLead(record: LeadRecord) {
  const leads = await readJson<LeadRecord[]>(leadsFile, []);
  leads.unshift(record);
  await writeJson(leadsFile, leads.slice(0, 1000));
}