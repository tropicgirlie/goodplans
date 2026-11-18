const escape = value => String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));

export function signInEmail(code, email, origin = 'https://usandabout.com') {
  const site = new URL(origin).origin;
  return {
    subject: 'Your Us & About sign-in code',
    text: `Your Us & About sign-in code is ${code}.\n\nEnter all six digits on the sign-in screen for ${email}. This code expires in five minutes and can only be used once. If you requested another code, use the newest email.\n\nNo password or separate signup is needed. Publishing is currently for invited beta hosts.\n\nNever share this code. If you did not request it, you can ignore this email.\n\nUs & About · Website beta\n${site}`,
    html: `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>Your Us & About sign-in code</title></head>
<body style="margin:0;background:#fff0ca;color:#23221b;font-family:Arial,Helvetica,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">Your six-digit code expires in five minutes. Use the newest email.</div>
<table role="presentation" width="100%" cellspacing="0" cellpadding="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:480px"><tr><td style="background:#f29ec2;padding:0 6px 6px 0">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#fffaf0;border:2px solid #23221b"><tr><td style="padding:28px 24px">
<img src="${escape(site)}/images/good-plans-mark.png" alt="" width="64" height="64" style="display:block;border:0;margin:0 0 16px">
<p style="margin:0 0 24px;font-size:17px;font-weight:bold">Us &amp; About <span style="font-size:12px;font-weight:normal">/ Website beta</span></p>
<h1 style="font-size:28px;line-height:1.15;letter-spacing:-.5px;margin:0 0 16px">Your plans are waiting.</h1>
<p style="font-size:16px;line-height:1.6;margin:0 0 24px">Enter this code on the sign-in screen for <strong style="overflow-wrap:anywhere">${escape(email)}</strong>.</p>
<p style="margin:0 0 24px;padding:18px 10px;text-align:center;background:#fff0ca;border:2px solid #23221b;font-family:Consolas,monospace;font-size:36px;font-weight:bold;letter-spacing:6px;line-height:1.2">${escape(code)}</p>
<p style="font-size:14px;line-height:1.6;margin:0 0 16px"><strong>Valid for five minutes, once only.</strong><br>If you requested another code, use the newest email.</p>
<p style="font-size:14px;line-height:1.6;margin:0;padding-top:20px;border-top:1px solid #dbc898">No password or separate signup is needed. Publishing is currently for invited beta hosts.</p>
</td></tr></table></td></tr><tr><td style="padding:20px 8px;font-size:12px;line-height:1.6;text-align:center">Never share your code. If you didn’t request it, ignore this email.<br><a href="${escape(site)}" style="color:#b93825">Us &amp; About</a> · Make time for your people.</td></tr></table>
</td></tr></table></body></html>`,
  };
}
