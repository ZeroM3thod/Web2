import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const pathname = request.nextUrl.pathname;

  // ── PUBLIC ROUTES (no auth needed) ──
  const publicRoutes = ["/", "/auth", "/maintenance"];
  const isPublic = publicRoutes.some(
    (r) => pathname === r || pathname.startsWith(r + "?")
  );

  // ── AUTH CALLBACK ──
  if (pathname.startsWith("/api/auth")) return supabaseResponse;

  // ── NOT LOGGED IN → AUTH ──
  if (!user && !isPublic) {
    return NextResponse.redirect(new URL("/auth", request.url));
  }

  // ── LOGGED IN → REDIRECT FROM /auth ──
  if (user && pathname === "/auth") {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, status")
      .eq("id", user.id)
      .single();

    if (profile?.role === "admin") {
      return NextResponse.redirect(new URL("/admin", request.url));
    }
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  // ── MAINTENANCE MODE CHECK ──
  if (user && !pathname.startsWith("/admin") && !pathname.startsWith("/api")) {
    const { data: settings } = await supabase
      .from("settings")
      .select("value")
      .eq("key", "display_options")
      .single();

    if (settings?.value?.maintenance_mode === true) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", user.id)
        .single();

      if (profile?.role !== "admin" && pathname !== "/maintenance") {
        return NextResponse.redirect(new URL("/maintenance", request.url));
      }
    }
  }

  // ── ADMIN ROUTE GUARD ──
  if (pathname.startsWith("/admin")) {
    if (!user) {
      return NextResponse.redirect(new URL("/auth", request.url));
    }
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
  }

  // ── SUSPENDED USER ──
  if (user && !pathname.startsWith("/admin")) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("status")
      .eq("id", user.id)
      .single();

    if (profile?.status === "suspended" && pathname !== "/suspended") {
      return NextResponse.redirect(new URL("/suspended", request.url));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};