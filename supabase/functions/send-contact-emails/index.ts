import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "jsr:@supabase/supabase-js@2";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function escapeHtml(value: string): string {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function sendResendEmail(
  apiKey: string,
  payload: Record<string, unknown>
): Promise<{ ok: boolean; error?: string; id?: string }> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    return {
      ok: false,
      error: (data as { message?: string })?.message || `Resend HTTP ${res.status}`,
    };
  }
  return { ok: true, id: (data as { id?: string })?.id };
}

function buildAdminEmailHtml(params: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): string {
  return `
    <div style="background:#1C1D20;padding:32px 20px;font-family:Inter,Arial,sans-serif;color:#F2F4F1;">
      <div style="max-width:580px;margin:0 auto;background:#232428;border:1px solid rgba(255,201,40,0.38);border-radius:16px;padding:28px;">
        <div style="font-family:monospace;font-size:11px;letter-spacing:2px;color:#FFC928;text-transform:uppercase;margin-bottom:10px;">
          New Portfolio Inquiry
        </div>
        <h2 style="margin:0 0 18px;font-size:22px;color:#F2F4F1;">
          ${escapeHtml(params.subject || "New Contact Message")}
        </h2>
        <div style="background:#1C1D20;border:1px solid rgba(242,244,241,0.12);border-radius:12px;padding:16px;margin-bottom:18px;font-size:14px;line-height:1.6;">
          <p style="margin:0 0 8px;"><strong style="color:#FFC928;">From:</strong> ${escapeHtml(params.name)}</p>
          <p style="margin:0 0 8px;"><strong style="color:#FFC928;">Email:</strong> <a href="mailto:${escapeHtml(params.email)}" style="color:#F2F4F1;">${escapeHtml(params.email)}</a></p>
          <p style="margin:0;"><strong style="color:#FFC928;">Subject:</strong> ${escapeHtml(params.subject || "—")}</p>
        </div>
        <div style="font-size:14px;line-height:1.7;color:#F2F4F1;white-space:pre-wrap;background:#1C1D20;border-left:3px solid #FFC928;padding:16px;border-radius:8px;">
          ${escapeHtml(params.message)}
        </div>
        <p style="margin:20px 0 0;font-size:12px;color:rgba(242,244,241,0.55);">
          Hit Reply to respond directly to ${escapeHtml(params.name)}.
        </p>
      </div>
    </div>
  `;
}

function buildUserConfirmationHtml(params: {
  name: string;
  subject: string;
  message: string;
  brandName: string;
}): string {
  return `
    <div style="background:#1C1D20;padding:32px 20px;font-family:Inter,Arial,sans-serif;color:#F2F4F1;">
      <div style="max-width:580px;margin:0 auto;background:#232428;border:1px solid rgba(255,201,40,0.38);border-radius:16px;padding:28px;">
        <div style="font-family:monospace;font-size:11px;letter-spacing:2px;color:#FFC928;text-transform:uppercase;margin-bottom:10px;">
          Message Received
        </div>
        <h2 style="margin:0 0 14px;font-size:22px;color:#F2F4F1;">
          Thank you, ${escapeHtml(params.name)}!
        </h2>
        <p style="margin:0 0 18px;font-size:14px;line-height:1.68;color:rgba(242,244,241,0.8);">
          We have received your message and will get back to you as soon as possible.
          Here is a copy of what you submitted:
        </p>
        <div style="background:#1C1D20;border:1px solid rgba(242,244,241,0.12);border-radius:12px;padding:16px;margin-bottom:18px;font-size:14px;line-height:1.6;">
          <p style="margin:0 0 8px;"><strong style="color:#FFC928;">Subject:</strong> ${escapeHtml(params.subject || "General Inquiry")}</p>
          <p style="margin:0;white-space:pre-wrap;color:rgba(242,244,241,0.86);">${escapeHtml(params.message)}</p>
        </div>
        <p style="margin:0;font-size:12px;color:rgba(242,244,241,0.52);">
          — ${escapeHtml(params.brandName || "Portfolio Team")}
        </p>
      </div>
    </div>
  `;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: CORS_HEADERS });
  }

  if (req.method !== "POST") {
    return new Response(
      JSON.stringify({ ok: false, error: "Method not allowed" }),
      { status: 405, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  }

  try {
    const body = await req.json();
    const name = String(body?.name || "").trim().slice(0, 120);
    const email = String(body?.email || "").trim().slice(0, 180);
    const subject = String(body?.subject || "").trim().slice(0, 200);
    const message = String(body?.message || "").trim().slice(0, 4000);

    if (!name || !isValidEmail(email) || !message) {
      return new Response(
        JSON.stringify({ ok: false, error: "Invalid name, email, or message." }),
        { status: 400, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const resendApiKey = Deno.env.get("RESEND_API_KEY");
    if (!resendApiKey) {
      return new Response(
        JSON.stringify({
          ok: false,
          configured: false,
          error: "RESEND_API_KEY secret is not configured yet.",
        }),
        { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL") || "";
    const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY") || "";
    let adminEmail = Deno.env.get("ADMIN_EMAIL") || "";
    let brandName = "Portfolio";

    if (supabaseUrl && supabaseAnonKey) {
      const sb = createClient(supabaseUrl, supabaseAnonKey);
      const { data: settingsRows } = await sb
        .from("site_settings")
        .select("key, value")
        .in("key", ["contact", "footer", "brand"]);

      (settingsRows || []).forEach((row: { key: string; value: Record<string, string> }) => {
        if (row.key === "contact" && !adminEmail && row.value?.email) {
          adminEmail = row.value.email;
        }
        if (row.key === "footer" && !adminEmail && row.value?.email) {
          adminEmail = row.value.email;
        }
        if (row.key === "brand" && row.value?.name) {
          brandName = row.value.name;
        }
      });
    }

    if (!adminEmail || !isValidEmail(adminEmail)) {
      return new Response(
        JSON.stringify({ ok: false, error: "Admin email is not configured or invalid." }),
        { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
      );
    }

    const fromAddress =
      Deno.env.get("EMAIL_FROM") || `${brandName} <onboarding@resend.dev>`;

    const [adminResult, userResult] = await Promise.all([
      sendResendEmail(resendApiKey, {
        from: fromAddress,
        to: [adminEmail],
        reply_to: email,
        subject: `[Portfolio] ${subject || "New message"} — ${name}`,
        html: buildAdminEmailHtml({ name, email, subject, message }),
      }),
      sendResendEmail(resendApiKey, {
        from: fromAddress,
        to: [email],
        reply_to: adminEmail,
        subject: `We received your message${subject ? `: ${subject}` : ""}`,
        html: buildUserConfirmationHtml({ name, subject, message, brandName }),
      }),
    ]);

    return new Response(
      JSON.stringify({
        ok: adminResult.ok || userResult.ok,
        adminSent: adminResult.ok,
        userSent: userResult.ok,
        adminError: adminResult.error || null,
        userError: userResult.error || null,
      }),
      { status: 200, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ ok: false, error: (err as Error)?.message || "Unexpected error" }),
      { status: 500, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } }
    );
  }
});
