import { getSupabaseServerClient } from "../../../lib/supabaseClient";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return Response.json({ ok: true, configured: false, items: [] });
  }
  const { data, error } = await supabase
    .from("bill_audits")
    .select(
      "id, created_at, utility_type, utility_board, district, billing_month, billed_units, billed_amount, expected_amount, variance_rupees, verdict, confidence"
    )
    .order("created_at", { ascending: false })
    .limit(10);

  if (error) {
    return Response.json(
      { ok: false, error: { message: error.message } },
      { status: 500 }
    );
  }
  return Response.json({ ok: true, configured: true, items: data ?? [] });
}

export async function POST(request: Request): Promise<Response> {
  const supabase = getSupabaseServerClient();
  if (!supabase) {
    return Response.json(
      {
        ok: false,
        error: {
          message:
            "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in Vercel.",
        },
      },
      { status: 503 }
    );
  }

  const body = (await request.json()) as {
    utilityType?: string;
    utilityBoard?: string | null;
    district?: string;
    billingMonth?: string;
    billedUnits?: number | null;
    billedAmount?: number | null;
    expectedAmount?: number | null;
    varianceRupees?: number | null;
    verdict?: string;
    confidence?: string;
    reasons?: string[];
  };

  if (!body.utilityType || !body.district || !body.billingMonth || !body.verdict) {
    return Response.json(
      { ok: false, error: { message: "Missing required audit summary fields." } },
      { status: 400 }
    );
  }

  const { data, error } = await supabase
    .from("bill_audits")
    .insert({
      utility_type: body.utilityType,
      utility_board: body.utilityBoard ?? null,
      district: body.district,
      billing_month: body.billingMonth,
      billed_units: body.billedUnits ?? null,
      billed_amount: body.billedAmount ?? null,
      expected_amount: body.expectedAmount ?? null,
      variance_rupees: body.varianceRupees ?? null,
      verdict: body.verdict,
      confidence: body.confidence ?? "Medium",
      reasons: Array.isArray(body.reasons) ? body.reasons.slice(0, 5) : [],
    })
    .select("id, created_at")
    .single();

  if (error) {
    return Response.json(
      { ok: false, error: { message: error.message } },
      { status: 500 }
    );
  }

  return Response.json({ ok: true, saved: data });
}
