import { readSessionToken } from "@/server/auth/currentUser";
import { readHistorySearchParams } from "@/server/manager/historyFilters";
import { exportHistory } from "@/server/manager/historyExport";

export async function GET(request: Request): Promise<Response> {
  const params = readHistorySearchParams(new URL(request.url).searchParams);
  const result = await exportHistory(await readSessionToken(), params, new Date());

  if (!result.ok) {
    return new Response(result.message, {
      status: result.status,
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }
  return new Response(result.content, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="${result.filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
