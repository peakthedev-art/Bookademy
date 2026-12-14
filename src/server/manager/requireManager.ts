import { ROLE } from "@/domain/types";
import type { StoreData } from "@/server/store/records";

export function isManager(data: Readonly<StoreData>, userId: number): boolean {
  return data.users.find((user) => user.id === userId)?.role === ROLE.MANAGER;
}
