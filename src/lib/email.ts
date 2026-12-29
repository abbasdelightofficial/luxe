export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
}

export async function sendTransactionalEmail(msg: EmailMessage): Promise<{ sent: boolean; mode: "resend" | "console" }> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "LUXE TRESSES <orders@luxetresses.example>";

  if (apiKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ from, to: msg.to, subject: msg.subject, html: msg.html }),
      });
      return { sent: res.ok, mode: "resend" };
    } catch {
      return { sent: false, mode: "resend" };
    }
  }

  console.info(`[EMAIL PREVIEW] To: ${msg.to} | Subject: ${msg.subject}`);
  return { sent: true, mode: "console" };
}

export function buildOrderConfirmationHtml(params: {
  orderNumber: string;
  customerName: string;
  totalFormatted: string;
  deliveryWindow: string;
  dutyMode: string;
  trackingUrl: string;
}) {
  return `
    <div style="font-family:Georgia,serif;background:#FAF8F5;padding:32px;color:#181615;">
      <p style="letter-spacing:3px;font-size:11px;color:#8E7351;">LUXE TRESSES ATELIER</p>
      <h1 style="font-weight:400;margin:8px 0 16px;">Thank you, ${params.customerName}</h1>
      <p style="font-family:sans-serif;font-size:14px;line-height:1.6;">
        Your order <strong>${params.orderNumber}</strong> has been confirmed for <strong>${params.totalFormatted}</strong>.
      </p>
      <p style="font-family:sans-serif;font-size:14px;line-height:1.6;">
        Estimated international delivery: <strong>${params.deliveryWindow}</strong> (${params.dutyMode}).
      </p>
      <p style="margin-top:24px;">
        <a href="${params.trackingUrl}" style="background:#181615;color:#FAF8F5;padding:12px 24px;text-decoration:none;font-family:sans-serif;font-size:12px;letter-spacing:1.5px;text-transform:uppercase;">Track Your Order</a>
      </p>
    </div>
  `;
}

