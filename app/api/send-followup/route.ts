import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import path from "path";
import fs from "fs";

interface FollowupPayload {
  api_secret: string;
  recipient_email: string;
  recipient_name: string;
  designation: string;
  regards_name: string;
  mobile: string;
  discussion_topic: string;
}

function buildFollowupEmailTemplate(
  recipientName: string,
  discussionTopic: string,
  regardsName: string,
  mobile: string
): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Follow-up Email</title>
</head>
<body style="margin:0; padding:20px; background-color:#f4f4f4; font-family:Arial, Helvetica, sans-serif;">

<table width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
    <td align="center">

      <table width="650" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff; border:1px solid #dddddd; border-radius:8px;">

        <!-- Header -->
        <tr>
          <td style="background:#0B5ED7; color:#ffffff; padding:20px; text-align:center; font-size:24px; font-weight:bold;">
            Thank You for Your Time
          </td>
        </tr>

        <!-- Body -->
        <tr>
          <td style="padding:30px; color:#333333; font-size:15px; line-height:1.8;">

            <p style="margin-top:0;">
              Dear <strong>${recipientName}</strong>,
            </p>

            <p>
              It was an absolute pleasure talking with you.
            </p>

            <p>
              I would like to extend my sincere gratitude for taking the time to catch up and share updates on your work. It is truly inspiring to witness your growth and achievements within your company over the years.
            </p>

            <p>
              Our discussion has sparked my enthusiasm for the possibility of strengthening our association. I believe the synergy between our businesses is strong, and I am eager to explore opportunities where we can work together to create mutual success.
            </p>

            <p>
              In light of our conversation regarding <strong>${discussionTopic}</strong>, I would like to stay in closer touch and explore potential collaboration opportunities between our companies that can complement each other's strengths.
            </p>

            <p>
              Once again, thank you for providing me with the opportunity to connect with you.
            </p>

            <p style="margin-bottom:0;">
              <strong>Regards,</strong><br><br>

              <strong>${regardsName}</strong><br>
              <span style="color:#555555;">${mobile}</span>
            </p>

          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f7f7f7; color:#777777; text-align:center; padding:15px; font-size:12px;">
            Thank you for your valuable time.
          </td>
        </tr>

      </table>

    </td>
  </tr>
</table>

</body>
</html>`;
}

export async function POST(request: NextRequest) {
  try {
    const payload: FollowupPayload = await request.json();

    // Verify API secret
    const apiSecret = process.env.FOLLOWUP_API_SECRET;
    if (!apiSecret || payload.api_secret !== apiSecret) {
      return NextResponse.json(
        { status: "error", message: "Unauthorized" },
        { status: 401 }
      );
    }

    // Validate payload
    if (!payload.recipient_email) {
      return NextResponse.json(
        { status: "error", message: "No recipient email provided" },
        { status: 400 }
      );
    }

    if (!payload.recipient_name) {
      return NextResponse.json(
        { status: "error", message: "Recipient name is required" },
        { status: 400 }
      );
    }

    // Create SMTP transporter
    const smtpPort = parseInt(process.env.SMTP_PORT || "587");
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: smtpPort,
      secure: smtpPort === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    // Build HTML email
    const htmlBody = buildFollowupEmailTemplate(
      payload.recipient_name,
      payload.discussion_topic || "wellness and personal growth",
      payload.regards_name || "Dr. Vrushali",
      payload.mobile || ""
    );

    // Get PDF attachment - fetch from public URL since filesystem access
// doesn't work in serverless environments
const appUrl = process.env.APP_URL || "https://www.drvrushali.com";
const pdfUrl = `${appUrl}/drvrushali.pdf`;

let attachments: { filename: string; content?: Buffer; path?: string }[] = [];

try {
  // Try local file first (works in non-serverless environments)
  const pdfPath = path.join(process.cwd(), "public", "drvrushali.pdf");
  if (fs.existsSync(pdfPath)) {
    attachments.push({
      filename: "drvrushali.pdf",
      path: pdfPath,
    });
    console.log("PDF attached from local path");
  } else {
    // Fetch PDF from public URL (for serverless/Vercel)
    const pdfResponse = await fetch(pdfUrl);
    if (pdfResponse.ok) {
      const pdfBuffer = Buffer.from(await pdfResponse.arrayBuffer());
      attachments.push({
        filename: "drvrushali.pdf",
        content: pdfBuffer,
      });
      console.log("PDF attached from URL");
    } else {
      console.warn("PDF not found at URL:", pdfUrl, "Status:", pdfResponse.status);
    }
  }
} catch (pdfError) {
  console.error("Error loading PDF:", pdfError);
}


    // Send email
    try {
      await transporter.sendMail({
        from: `"Dr. Vrushali" <${process.env.SMTP_USER}>`,
        to: payload.recipient_email,
        subject: "Thank You for Your Time",
        html: htmlBody,
        attachments: attachments,
      });

      return NextResponse.json({
        status: "success",
        message: `Email sent successfully to ${payload.recipient_email}`,
        recipient: payload.recipient_email,
        has_attachment: attachments.length > 0,
      });
    } catch (emailError: unknown) {
      const errorMessage =
        emailError instanceof Error ? emailError.message : "Unknown error";
      return NextResponse.json(
        {
          status: "error",
          message: `Failed to send email: ${errorMessage}`,
          recipient: payload.recipient_email,
        },
        { status: 500 }
      );
    }
  } catch (error: unknown) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      { status: "error", message: errorMessage },
      { status: 500 }
    );
  }
}

// Health check
export async function GET() {
  return NextResponse.json({
    status: "ok",
    service: "followup-email-sender",
    timestamp: new Date().toISOString(),
  });
}
