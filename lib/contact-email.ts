import type { Inquiry } from "./contact";

function escapeHtml(text: string) {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

const label =
  "font: 11px/1.5 'Courier New',monospace;letter-spacing:1.4px;text-transform:uppercase";

function emailLayout(title: string, preview: string, content: string, footer: string) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;background:#ece9e0;color:#1e1f1c;font-family:Arial,Helvetica,sans-serif">
  <div style="display:none;max-height:0;overflow:hidden">${escapeHtml(preview)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#ece9e0">
    <tr><td align="center" style="padding:32px 12px">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:580px;table-layout:fixed;background:#fbfaf7;border:1px solid #d6d4cb;border-radius:10px">
        <tr><td style="padding:26px 6%;border-bottom:1px solid #d6d4cb">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr>
            <td style="font-size:26px;font-weight:bold;letter-spacing:-1.6px">tharindu<span style="color:#9e3e28">.</span></td>
            <td align="right" style="${label};color:#9e3e28">Portfolio</td>
          </tr></table>
        </td></tr>
        <tr><td style="padding:34px 6%;word-wrap:break-word;overflow-wrap:anywhere">
          ${content}
        </td></tr>
        <tr><td style="padding:20px 6%;border-top:1px solid #d6d4cb;color:#595b54;font-size:13px;line-height:1.6">${escapeHtml(footer)}</td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

export function contactEmail({ name, email, message }: Inquiry) {
  const address = escapeHtml(email);
  const reply = "mailto:" + encodeURIComponent(email).replace("%40", "@");
  return {
    subject: `Portfolio inquiry from ${name}`,
    text: `New message from ${name} <${email}>\n\n${message}\n\nReply directly to reach ${email}.`,
    html: emailLayout(
      "New portfolio message",
      message.slice(0, 120),
      `
          <p style="margin:0 0 10px;${label};color:#595b54">New message from</p>
          <h1 style="margin:0 0 6px;font-size:34px;line-height:1.15;letter-spacing:-1.4px;font-weight:500">${escapeHtml(name)}<span style="color:#9e3e28">.</span></h1>
          <a style="color:#9e3e28;font-size:15px;text-decoration:underline" href="${reply}">${address}</a>
          <p dir="auto" style="margin:28px 0;font-size:16px;line-height:1.7;color:#373933">${escapeHtml(message).replaceAll("\n", "<br>")}</p>
          <a href="${reply}" style="display:inline-block;background:#1e1f1c;color:#f6f4ee;border-radius:6px;padding:15px 22px;font-size:14px;text-decoration:none">Reply by email &nbsp; ↗</a>`,
      "Sent through the contact form on Tharindu’s portfolio.",
    ),
  };
}

// Never forward visitor-supplied names, links or messages to an unverified address.
export function confirmationEmail() {
  const subject = "I’ve received your message";
  const thanks = "Thanks for reaching out.";
  const acknowledgement = "I’ve received your message and will get back to you as soon as I can.";
  const followUp = "If you’d like to add anything, just reply to this email.";
  const footer =
    "This is an automatic confirmation from Tharindu’s portfolio. If you didn’t send a message, you can ignore this email.";
  return {
    subject,
    text: `${thanks}\n\n${acknowledgement}\n\n${followUp}\n\nTharindu Nimesh\n\n${footer}`,
    html: emailLayout(
      subject,
      thanks,
      `<p style="margin:0 0 14px;${label};color:#9e3e28">Message received</p>
          <h1 style="margin:0 0 22px;font-size:34px;line-height:1.15;letter-spacing:-1.4px;font-weight:500">Thanks for reaching&nbsp;out<span style="color:#9e3e28">.</span></h1>
          <p style="margin:0 0 16px;font-size:16px;line-height:1.7;color:#373933">${acknowledgement}</p>
          <p style="margin:0 0 26px;font-size:16px;line-height:1.7;color:#373933">${followUp}</p>
          <p style="margin:0;font-size:16px;font-weight:bold">Tharindu Nimesh</p>`,
      footer,
    ),
  };
}
