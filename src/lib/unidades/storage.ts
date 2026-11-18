import type { SchoolUnit } from "./types";
import { seedUnits } from "./mock-data";
export const UNITS_STORAGE_KEY = "echoSchoolUnits";
export function loadUnits(): SchoolUnit[] {
 if(typeof window === "undefined") return seedUnits;
 try { const raw=localStorage.getItem(UNITS_STORAGE_KEY); if(!raw)return structuredClone(seedUnits);
 const parsed:unknown=JSON.parse(raw);
 if(!Array.isArray(parsed) || !parsed.every((x)=>x && typeof x === "object" && typeof x.id === "string" && typeof x.nome === "string" && x.endereco && x.contato && x.infraestrutura && Array.isArray(x.modalidades))) throw new Error("Formato inválido");
 return parsed as SchoolUnit[];
 } catch { return structuredClone(seedUnits); }
}
export function saveUnits(units:SchoolUnit[]):boolean { try { localStorage.setItem(UNITS_STORAGE_KEY,JSON.stringify(units)); return true; } catch { return false; } }
