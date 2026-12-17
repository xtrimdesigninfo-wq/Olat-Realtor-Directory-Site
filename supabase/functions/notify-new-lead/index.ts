// Supabase Edge Function: notify-new-lead
// Deploy via: supabase functions deploy notify-new-lead
// Trigger via Supabase Database Webhook on public.leads INSERT.

import { serve } from 'https://deno.land/std@0.208.0/http/server.ts';

interface LeadPayload {
  record?: {
    id: string;
    type: string;
    full_name: string;
    phone: string;
    email: string;
    preferred_contact: string;
    budget_range?: string | null;
    message?: string | null;
    source_page?: string | null;
    created_at: string;
  };
}

serve(async (req: Request) => {
  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), { status: 405 });
  }

  const resendApiKey = Deno.env.get('RESEND_API_KEY');
  const agencyEmail = Deno.env.get('AGENCY_ALERT_EMAIL') || 'advisory@olatrealtors.com';

  // Gracefully skip if Resend API key is not configured
  if (!resendApiKey) {
    return new Response(
      JSON.stringify({ ok: true, skipped: true, reason: 'RESEND_API_KEY not configured' }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  }

  try {
    const payload = (await req.json()) as LeadPayload;
    const lead = payload.record;
    if (!lead) {
      return new Response(JSON.stringify({ error: 'Missing lead record' }), { status: 400 });
    }

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Olat Realtors Lead Desk <alerts@olatrealtors.com>',
        to: [agencyEmail],
        subject: `New ${lead.type.toUpperCase()} Lead: ${lead.full_name}`,
        text: [
          `New Lead Received (${lead.type})`,
          `Name: ${lead.full_name}`,
          `Phone: ${lead.phone}`,
          `Email: ${lead.email}`,
          `Preferred Contact: ${lead.preferred_contact}`,
          `Budget Range: ${lead.budget_range || 'Not specified'}`,
          `Source Page: ${lead.source_page || 'Direct'}`,
          `Message: ${lead.message || 'None'}`,
        ].join('\n'),
      }),
    });

    const data = await res.json();
    return new Response(JSON.stringify({ ok: res.ok, data }), {
      status: res.ok ? 200 : 502,
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected error' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
});
