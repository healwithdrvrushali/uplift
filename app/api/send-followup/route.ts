import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import path from "path";
import fs from "fs";

// Every follow-up email is copied to this address for internal record keeping.
const CC_EMAIL = "yogesh.happinessholistic@gmail.com";

interface FollowupPayload {
  api_secret: string;
  recipient_email: string;
  recipient_name: string;
  designation: string;
  regards_name: string;
  mobile: string;
  organization_name: string;
}

function buildFollowupEmailTemplate(
  recipientName: string,
  organizationName: string,
  regardsName: string,
  mobile: string
): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>Thank You for Your Time</title>
</head>
<body style="margin:0; padding:20px; background-color:#f4f4f4; font-family:Arial, Helvetica, sans-serif;">

<table width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
    <td align="center">

      <table width="650" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff; border:1px solid #dddddd; border-radius:8px;">

        

        <!-- Body -->
        <tr>
          <td style="padding:30px; color:#333333; font-size:15px; line-height:1.8;">

            <p style="margin-top:0;">
              Dear <strong>${recipientName}</strong>,
            </p>

            <p>
              Thank you for taking the time to meet with our representative today. It was a pleasure connecting with you and learning more about <strong>${organizationName}</strong>.
            </p>

            <p>
              At Happiness Holistic Clinic, we conduct engaging workshops and well-being programs that help individuals build emotional resilience, manage stress, and improve overall mental wellness.
            </p>

            <p>
              As discussed, I have attached the profile for your reference. I am sure we get the opportunity to collaborate and create a meaningful impact together.
            </p>

            <p>
              Looking forward to staying connected.
            </p>

            <p style="margin-bottom:0;">
  <strong>Warm Regards,</strong><br><br>

  <strong>${regardsName}</strong><br>
  <span style="color:#555555;">${mobile}</span><br>
  <span style="color:#555555;">Dr. Vrushali Saraswat's</span><br>
  <span style="color:#555555;">Happiness Holistic Clinic</span><br>
  <a href="https://www.drvrushali.com"
     style="color:#0000FF; text-decoration:none;"
     target="_blank"
     rel="noopener noreferrer">
    www.drvrushali.com
  </a><br>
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
      payload.organization_name || "your organization",
      payload.regards_name || "Dr. Vrushali",
      payload.mobile || ""
    );

    // Get PDF attachment
    const appUrl = process.env.APP_URL || "https://www.drvrushali.com";
    const pdfUrl = `${appUrl}/drvrushali.pdf`;

    let attachments: { filename: string; content?: Buffer; path?: string }[] = [];

    try {
      const pdfPath = path.join(process.cwd(), "public", "drvrushali.pdf");
      if (fs.existsSync(pdfPath)) {
        attachments.push({
          filename: "drvrushali.pdf",
          path: pdfPath,
        });
        console.log("PDF attached from local path");
      } else {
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

    // Skip the CC when the recipient is already that address, otherwise the
    // same mailbox receives the message twice.
    const recipient = payload.recipient_email.trim();
    const ccList =
      recipient.toLowerCase() === CC_EMAIL.toLowerCase() ? [] : [CC_EMAIL];

    // Send email
    try {
      await transporter.sendMail({
        from: `"Dr. Vrushali" <${process.env.SMTP_USER}>`,
        to: recipient,
        cc: ccList,
        subject: "Thank You for Your Time",
        html: htmlBody,
        attachments: attachments,
      });

      return NextResponse.json({
        status: "success",
        message: `Email sent successfully to ${recipient}`,
        recipient: recipient,
        cc: ccList,
        has_attachment: attachments.length > 0,
      });
    } catch (emailError: unknown) {
      const errorMessage =
        emailError instanceof Error ? emailError.message : "Unknown error";
      return NextResponse.json(
        {
          status: "error",
          message: `Failed to send email: ${errorMessage}`,
          recipient: recipient,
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
