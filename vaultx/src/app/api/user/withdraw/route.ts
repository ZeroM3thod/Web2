import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { withdrawalSchema } from "@/lib/validations";
import { NETWORK_FEES } from "@/lib/constants";

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient();

    // ── Auth check ──
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // ── Parse & validate body ──
    const body = await request.json();
    const parsed = withdrawalSchema.safeParse({
      ...body,
      amount: Number(body.amount),
    });

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", issues: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { amount, wallet_address, network, note } = parsed.data;

    // ── Fetch user profile ──
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("id, balance, status, referred_by")
      .eq("id", user.id)
      .single();

    if (profileError || !profile) {
      return NextResponse.json({ error: "Profile not found" }, { status: 404 });
    }

    // ── Status check ──
    if (profile.status === "suspended") {
      return NextResponse.json(
        { error: "Your account is suspended. Contact support." },
        { status: 403 }
      );
    }

    // ── Balance check ──
    const fee = NETWORK_FEES[network as keyof typeof NETWORK_FEES]?.fee ?? 0.5;
    const total = amount; // amount user wants to withdraw (fee deducted server-side)

    if (profile.balance < total) {
      return NextResponse.json(
        { error: `Insufficient balance. Available: $${profile.balance.toFixed(2)}` },
        { status: 400 }
      );
    }

    if (amount - fee <= 0) {
      return NextResponse.json(
        { error: "Amount is too small after fees." },
        { status: 400 }
      );
    }

    // ── Check for pending withdrawal (one at a time) ──
    const { count: pendingCount } = await supabase
      .from("withdrawals")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id)
      .eq("status", "pending");

    if ((pendingCount ?? 0) > 0) {
      return NextResponse.json(
        { error: "You already have a pending withdrawal. Wait for it to be processed." },
        { status: 400 }
      );
    }

    // ── Insert withdrawal (trigger handles net_amount & referrer_commission) ──
    const { data: withdrawal, error: insertError } = await supabase
      .from("withdrawals")
      .insert({
        user_id: user.id,
        amount,
        fee,
        wallet_address: wallet_address.trim(),
        network: network as "TRC-20" | "ERC-20" | "BEP-20",
        note: note?.trim() || null,
      })
      .select()
      .single();

    if (insertError) {
      console.error("Withdrawal insert error:", insertError);
      return NextResponse.json(
        { error: "Failed to submit withdrawal. Please try again." },
        { status: 500 }
      );
    }

    // ── Send notification to user ──
    await supabase.from("notifications").insert({
      user_id: user.id,
      title: "Withdrawal Submitted",
      message: `Your withdrawal request of $${amount.toFixed(2)} USDT via ${network} has been submitted and is pending approval.`,
      type: "info",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Withdrawal request submitted successfully.",
        data: {
          id: withdrawal.id,
          amount: withdrawal.amount,
          fee: withdrawal.fee,
          net_amount: withdrawal.net_amount,
          network: withdrawal.network,
          wallet_address: withdrawal.wallet_address,
          status: withdrawal.status,
          created_at: withdrawal.created_at,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Withdraw route error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

// ── GET: fetch user's withdrawal history ──
export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const page = parseInt(searchParams.get("page") ?? "1", 10);
    const limit = parseInt(searchParams.get("limit") ?? "10", 10);
    const offset = (page - 1) * limit;

    let query = supabase
      .from("withdrawals")
      .select("*", { count: "exact" })
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (status && status !== "all") {
      query = query.eq("status", status as "pending" | "approved" | "completed" | "rejected");
    }

    const { data, error, count } = await query;

    if (error) {
      return NextResponse.json({ error: "Failed to fetch withdrawals" }, { status: 500 });
    }

    return NextResponse.json({
      data,
      pagination: {
        total: count ?? 0,
        page,
        limit,
        pages: Math.ceil((count ?? 0) / limit),
      },
    });
  } catch (err) {
    console.error("Withdraw GET error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}