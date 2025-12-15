import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const RESEND_API_KEY = Deno.env.get("RESEND_API_KEY") || "";

interface EmailPayload {
  email: string;
  incidentId: number;
  status?: string;
  comment?: string;
  title?: string;
  message?: string;
}

serve(async (req) => {
  try {
    // CORS headers
    if (req.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "POST, OPTIONS",
          "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
        },
      });
    }

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? ""
    );

    const payload: EmailPayload = await req.json();

    if (!payload.email) {
      return new Response(
        JSON.stringify({ error: "Email is required" }),
        {
          status: 400,
          headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
        }
      );
    }

    // Get incident details
    const { data: incident } = await supabaseClient
      .from("incidentProfile")
      .select("category, status")
      .eq("id", payload.incidentId)
      .single();

    const incidentRef = `INC-${payload.incidentId}`;
    const status = payload.status || incident?.status || "Unknown";
    const category = incident?.category || "Cybercrime";

    // Build email content
    const emailSubject = payload.title || `Incident Update: ${incidentRef}`;
    
    let emailBody = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #2563eb;">CYBER-TAP Incident Update</h2>
        <p>Dear User,</p>
        <p>We wanted to inform you about an update regarding your reported incident:</p>
        
        <div style="background-color: #f3f4f6; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Incident Reference:</strong> ${incidentRef}</p>
          <p><strong>Category:</strong> ${category}</p>
          <p><strong>Status:</strong> ${status}</p>
        </div>
    `;

    if (payload.comment) {
      emailBody += `
        <div style="background-color: #fef3c7; padding: 15px; border-left: 4px solid #f59e0b; margin: 20px 0;">
          <p><strong>Update/Comment:</strong></p>
          <p>${payload.comment}</p>
        </div>
      `;
    }

    if (payload.message) {
      emailBody += `<p>${payload.message}</p>`;
    }

    emailBody += `
        <p>You can view more details about your incident by logging into your CYBER-TAP account.</p>
        <p>Thank you for reporting cybercrime and helping keep Zambia safe.</p>
        <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 30px 0;">
        <p style="color: #6b7280; font-size: 12px;">
          This is an automated message from CYBER-TAP. Please do not reply to this email.
        </p>
      </div>
    `;

    // Send email using Resend API
    if (RESEND_API_KEY) {
      const resendResponse = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${RESEND_API_KEY}`,
        },
        body: JSON.stringify({
          from: "CYBER-TAP <noreply@cybertap.zm>",
          to: payload.email,
          subject: emailSubject,
          html: emailBody,
        }),
      });

      if (!resendResponse.ok) {
        const error = await resendResponse.json();
        console.error("Resend API error:", error);
      }
    } else {
      // Fallback: Log email instead of sending (for development)
      console.log("Email would be sent:", {
        to: payload.email,
        subject: emailSubject,
        body: emailBody,
      });
    }

    // Update notification record to mark email as sent
    await supabaseClient
      .from("notification")
      .update({ email_sent: true })
      .eq("incident_id", payload.incidentId)
      .order("sent_at", { ascending: false })
      .limit(1);

    return new Response(
      JSON.stringify({ success: true, message: "Email notification sent" }),
      {
        status: 200,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      }
    );
  } catch (error) {
    console.error("Error sending email notification:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", "Access-Control-Allow-Origin": "*" },
      }
    );
  }
});

