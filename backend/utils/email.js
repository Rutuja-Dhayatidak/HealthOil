const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: process.env.SMTP_PORT,
  secure: process.env.SMTP_PORT === '465',
  auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
  connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
});

const escapeHtml = (str = '') =>
  String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const formatBodyHtml = (text = '') => {
  const escaped = escapeHtml(text);
  const withLinks = escaped.replace(
    /(https?:\/\/[^\s<]+)/g,
    '<a href="$1" style="color:#002F24;font-weight:700;text-decoration:underline;">$1</a>'
  );
  return withLinks
    .split(/\n{2,}/)
    .map((para) => `<p style="margin:0 0 14px 0;line-height:1.65;color:#234230;font-size:15px;">${para.replace(/\n/g, '<br/>')}</p>`)
    .join('');
};

const buildBrandedEmailHtml = ({ subject, text, badge = 'HealthOil Update', ctaText = '', ctaUrl = '' }) => {
  const safeSubject = escapeHtml(subject);
  const safeBadge = escapeHtml(badge);
  const bodyContent = formatBodyHtml(text);
  const ctaBlock = ctaText && ctaUrl
    ? `<div style="margin:26px 0 8px 0;text-align:center;">
         <a href="${escapeHtml(ctaUrl)}" style="display:inline-block;background-color:#E3AE3D;color:#143320;font-weight:800;font-size:14px;text-decoration:none;padding:13px 28px;border-radius:999px;letter-spacing:0.3px;">
           ${escapeHtml(ctaText)} &rarr;
         </a>
       </div>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeSubject}</title>
</head>
<body style="margin:0;padding:0;background-color:#FAF7F0;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#143320;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF7F0;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background-color:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #E6DEC8;box-shadow:0 8px 28px rgba(0,47,36,0.08);">
          <!-- Header -->
          <tr>
            <td style="background:linear-gradient(135deg,#014D3A 0%,#002F24 100%);padding:28px 32px;text-align:center;border-bottom:3px solid #D4AF37;">
              <div style="display:inline-block;background-color:rgba(212,175,55,0.16);border:1px solid rgba(212,175,55,0.45);color:#F6D365;font-size:10px;font-weight:800;letter-spacing:1.6px;text-transform:uppercase;padding:5px 14px;border-radius:999px;margin-bottom:12px;">
                ${safeBadge}
              </div>
              <h1 style="margin:0;font-family:Georgia,'Times New Roman',serif;font-size:28px;font-weight:700;color:#FFFFFF;letter-spacing:0.5px;">
                <a href="https://healthyoil.cafe" style="color:#FFFFFF;text-decoration:none;">
                  Health<span style="color:#E3AE3D;">Oil</span>
                </a>
              </h1>
              <p style="margin:6px 0 0 0;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#C7D8CD;font-weight:600;">
                Pure Goodness. Better Life.
              </p>
            </td>
          </tr>

          <!-- Content -->
          <tr>
            <td style="padding:32px 32px 24px 32px;">
              <h2 style="margin:0 0 18px 0;font-family:Georgia,'Times New Roman',serif;font-size:21px;font-weight:700;color:#002F24;line-height:1.3;">
                ${safeSubject}
              </h2>
              ${bodyContent}
              ${ctaBlock}
            </td>
          </tr>

          <!-- Trust Strip -->
          <tr>
            <td style="padding:0 32px 24px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FAF6EC;border:1px solid #EDE3C8;border-radius:12px;">
                <tr>
                  <td style="padding:12px 16px;text-align:center;font-size:11px;font-weight:700;color:#1F5E3B;">
                    100% Natural &bull; Wood-Pressed &amp; Cold-Pressed &bull; Zero Preservatives
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#143320;padding:18px 32px;text-align:center;">
              <p style="margin:0 0 6px 0;font-size:12px;">
                <a href="https://healthyoil.cafe" style="color:#E3AE3D;font-weight:700;text-decoration:none;">
                  healthyoil.cafe
                </a>
              </p>
              <p style="margin:0;font-size:11px;color:#C7D8CD;">
                &copy; ${new Date().getFullYear()} <strong style="color:#E3AE3D;">HealthOil</strong>. Freshly pressed cooking oils from trusted local shops.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

const sendEmail = async (to, subject, text, options = {}) => {
  try {
    const html = options.html || buildBrandedEmailHtml({
      subject,
      text,
      badge: options.badge || 'HealthOil',
      ctaText: options.ctaText || '',
      ctaUrl: options.ctaUrl || ''
    });

    const mailOptions = {
      from: process.env.SMTP_FROM || `"HealthOil" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
      html,
    };
    const result = await transporter.sendMail(mailOptions);
    if (options.requireDelivery && result.rejected?.length) throw new Error('Recipient rejected');
    return result;

  } catch (error) {
    if (options.requireDelivery) throw Object.assign(new Error('Email delivery failed'), { status: 502 });
    console.error('Email delivery failed');
  }
};

module.exports = { sendEmail, buildBrandedEmailHtml };
