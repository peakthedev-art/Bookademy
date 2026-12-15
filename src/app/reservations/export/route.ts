import { readSessionToken } from "@/server/auth/currentUser";
import { exportReservations } from "@/server/reservations/reservationsExport";

export async function GET(): Promise<Response> {
  const result = await exportReservations(await readSessionToken(), new Date());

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
