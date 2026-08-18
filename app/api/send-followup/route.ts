import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import path from "path";
import fs from "fs";

// Every follow-up email is copied to this address for internal record keeping.
const CC_EMAIL = "yogesh.happinessholistic@gmail.com";

// Public website used in the signature block.
const WEBSITE_URL = "https://www.drvrushali.com";

// Clinic profile PDF that is attached to EVERY email.
const PROFILE_PDF = "drvrushali.pdf";

/**
 * Payload sent by the Google Apps Script.
 *
 * Sheet columns -> payload fields:
 *   B  Name              -> recipient_name
 *   C  Designation       -> designation
 *   E  Mobile            -> (fallback for mobile)
 *   F  Email ID          -> recipient_email
 *   H  Organization Name -> organization_name
 *   I  Select Type       -> select_type      ("Thank You" | "Proposal")
 *   J  Proposal Type     -> proposal_type    ("Beyond CGPA" | "LBD" | "HR" | "SRIJAN")
 *   L  Regards           -> regards_name
 *   M  Mobile No.        -> mobile
 */
interface FollowupPayload {
  api_secret: string;
  recipient_email: string;
  recipient_name: string;
  designation?: string;
  regards_name?: string;
  mobile?: string;
  organization_name?: string;
  select_type?: string;
  proposal_type?: string;
}

type TemplateKey = "THANK_YOU" | "BEYOND_CGPA" | "LBD" | "HR" | "SRIJAN";

interface TemplateContext {
  recipientName: string;
  organizationName: string;
  regardsName: string;
  mobile: string;
}

/** Extra PDF (besides the clinic profile) attached for each template. */
const TEMPLATE_ATTACHMENT: Record<TemplateKey, string | null> = {
  THANK_YOU: null,
  BEYOND_CGPA: "Beyond_CGPA.pdf",
  LBD: "Life_By_Design.pdf",
  HR: "Happiness_reset.pdf",
  SRIJAN: "Srijan_Talks.pdf",
};

/** Subject line per template. */
const TEMPLATE_SUBJECT: Record<TemplateKey, string> = {
  THANK_YOU: "Thank You for Your Time",
  BEYOND_CGPA: "Beyond CGPA - An Experience Beyond Academics",
  LBD: "Life By Design - A 90-Minute Interactive Workshop",
  HR: "Happiness Reset - Corporate Well-being Workshop",
  SRIJAN: "SRIJAN - Emotional Regulation Program for Adolescents",
};

/**
 * Signature lines used ONLY when the Regards column is Dr. Vrushali Saraswat.
 * These match the designation shown in the corresponding proposal document and
 * always include "Author of Uplift".
 */
const TEMPLATE_SIGNATURE_LINES: Record<TemplateKey, string[]> = {
  THANK_YOU: [
    "Happiness Strategist",
    "Author of \"Uplift\"",
    "Founder, Happiness Holistic Clinic",
    "Stay Happy, Stay Healthy",
  ],
  BEYOND_CGPA: [
    "Happiness Strategist",
    "Author of \"Uplift\"",
    "Founder, Happiness Holistic Clinic",
    "Stay Happy, Stay Healthy",
  ],
  LBD: [
    "Happiness Strategist",
    "Author of \"Uplift\"",
    "Founder, Happiness Holistic Clinic",
    "Stay Happy, Stay Healthy",
  ],
  HR: [
    "Happiness Strategist",
    "Author of \"Uplift\"",
    "Founder, Happiness Holistic Clinic",
    "Stay Happy, Stay Healthy",
  ],
  SRIJAN: [
    "Holistic Happiness Coach",
    "Author of \"Uplift\"",
    "Founder, Happiness Holistic Clinic",
    "Stay Happy, Stay Healthy",
  ],
};

/** Lower-cased, alphanumeric-only form of a value, for tolerant matching. */
function slug(value?: string): string {
  return (value || "").toString().toLowerCase().replace(/[^a-z0-9]/g, "");
}

/** Escape user supplied values before injecting them into the HTML email. */
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** True when the Regards column refers to Dr. Vrushali Saraswat herself. */
function isDrVrushali(regardsName: string): boolean {
  return slug(regardsName).includes("vrushalisaraswat");
}

/** Map a Proposal Type cell value to a template key. */
function resolveProposalTemplate(proposalType?: string): TemplateKey | null {
  const key = slug(proposalType);
  if (!key) return null;

  if (key.includes("beyondcgpa") || key === "cgpa" || key.includes("cgpa")) {
    return "BEYOND_CGPA";
  }
  if (key === "lbd" || key.includes("lifebydesign")) {
    return "LBD";
  }
  if (key.includes("srijan")) {
    return "SRIJAN";
  }
  if (key === "hr" || key.includes("happinessreset") || key.includes("hrproposal")) {
    return "HR";
  }
  return null;
}

/**
 * Decide which template to send from Select Type + Proposal Type.
 *
 * - Select Type "Thank You"  -> thank-you template (profile PDF only)
 * - Select Type "Proposal"   -> proposal template based on Proposal Type
 */
function resolveTemplate(
  selectType?: string,
  proposalType?: string
): { template: TemplateKey | null; error?: string } {
  const select = slug(selectType);
  const proposalTemplate = resolveProposalTemplate(proposalType);

  if (select.includes("thank")) {
    return { template: "THANK_YOU" };
  }

  if (select.includes("proposal")) {
    if (!proposalTemplate) {
      return {
        template: null,
        error: `Unknown proposal type: "${proposalType || ""}". Expected Beyond CGPA, LBD, HR or SRIJAN.`,
      };
    }
    return { template: proposalTemplate };
  }

  // Select Type is empty or unrecognised: fall back on the Proposal Type when
  // it is usable, otherwise keep the original thank-you behaviour.
  if (proposalTemplate) {
    return { template: proposalTemplate };
  }
  return { template: "THANK_YOU" };
}

/** Standard bullet list used by the proposal templates. */
function bulletList(items: string[]): string {
  const rows = items
    .map(
      (item) =>
        `<li style="margin-bottom:8px;">${item}</li>`
    )
    .join("");
  return `<ul style="margin:0 0 18px 0; padding-left:22px; color:#333333;">${rows}</ul>`;
}

/**
 * Signature block.
 *
 * When Regards is Dr. Vrushali Saraswat, the block mirrors the proposal
 * document (designation + Author of Uplift + Founder + tagline).
 * For any other representative, the original structure is kept.
 */
function buildSignature(template: TemplateKey, ctx: TemplateContext): string {
  const mobile = escapeHtml(ctx.mobile);
  const website = `<a href="${WEBSITE_URL}" style="color:#0000FF; text-decoration:none;" target="_blank" rel="noopener noreferrer">www.drvrushali.com</a>`;

  if (isDrVrushali(ctx.regardsName)) {
    const lines = TEMPLATE_SIGNATURE_LINES[template]
      .map((line) => `<span style="color:#555555;">${line}</span><br>`)
      .join("\n  ");

    return `<p style="margin-bottom:0;">
  <strong>Warm Regards,</strong><br><br>

  <strong>Dr. Vrushali Saraswat</strong><br>
  ${lines}
  ${mobile ? `<span style="color:#555555;">${mobile}</span><br>` : ""}
  ${website}<br>
</p>`;
  }

  return `<p style="margin-bottom:0;">
  <strong>Warm Regards,</strong><br><br>

  <strong>${escapeHtml(ctx.regardsName)}</strong><br>
  ${mobile ? `<span style="color:#555555;">${mobile}</span><br>` : ""}
  <span style="color:#555555;">Dr. Vrushali Saraswat's</span><br>
  <span style="color:#555555;">Happiness Holistic Clinic</span><br>
  ${website}<br>
</p>`;
}

/** Shared HTML shell so every template looks identical. */
function wrapEmail(title: string, body: string, footer: string): string {
  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <title>${title}</title>
</head>
<body style="margin:0; padding:20px; background-color:#f4f4f4; font-family:Arial, Helvetica, sans-serif;">

<table width="100%" cellpadding="0" cellspacing="0" border="0">
  <tr>
    <td align="center">

      <table width="650" cellpadding="0" cellspacing="0" border="0" style="background:#ffffff; border:1px solid #dddddd; border-radius:8px;">

        <!-- Body -->
        <tr>
          <td style="padding:30px; color:#333333; font-size:15px; line-height:1.8;">

${body}

          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f7f7f7; color:#777777; text-align:center; padding:15px; font-size:12px;">
            ${footer}
          </td>
        </tr>

      </table>

    </td>
  </tr>
</table>

</body>
</html>`;
}

/** Thank-you email (Select Type = Thank You). */
function buildThankYouEmail(template: TemplateKey, ctx: TemplateContext): string {
  const body = `            <p style="margin-top:0;">
              Dear <strong>${escapeHtml(ctx.recipientName)}</strong>,
            </p>

            <p>
              Thank you for taking the time to meet with our representative today. It was a pleasure connecting with you and learning more about <strong>${escapeHtml(ctx.organizationName)}</strong>.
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

${buildSignature(template, ctx)}`;

  return wrapEmail("Thank You for Your Time", body, "Thank you for your valuable time.");
}

/** Beyond CGPA proposal email. */
function buildBeyondCgpaEmail(template: TemplateKey, ctx: TemplateContext): string {
  const body = `            <p style="margin-top:0;">
              Dear <strong>${escapeHtml(ctx.recipientName)}</strong>,
            </p>
            <p>
            Thank you for taking the time to meet with our representative today. It was a pleasure connecting with you and learning more about <strong>${escapeHtml(ctx.organizationName)}</strong>.
            </p>
            <p>
              A CGPA can measure academic performance. But can it measure confidence, resilience, clarity, or readiness for life?
            </p>

            <p>
              That question led to the creation of <strong>Beyond CGPA</strong> &mdash; an interactive student experience designed to develop what conventional academics often leave unmeasured: self-awareness, emotional resilience, communication, confidence, decision-making and real-world readiness.
            </p>

            <p>
              As discussed with <strong>${escapeHtml(ctx.regardsName)}</strong>, I would be delighted to bring Beyond CGPA to to your institution.
            </p>

            <p>
              With 26 years of experience working with students and young adults, I have seen one pattern repeatedly &mdash; bright students don't always struggle because they lack ability; sometimes they struggle because they lack the tools to handle pressure, comparison, uncertainty and expectations.
            </p>

            <p>
              Beyond CGPA is designed to address exactly that.
            </p>

            <p style="margin-bottom:10px;">
              <strong>To create the right experience, we request:</strong>
            </p>

${bulletList([
    "Auditorium with a minimum capacity of 200 students",
    "Professional mic, sound and PPT/AV setup",
    "A distraction-free session with students present for the complete experience",
    "4&ndash;5 nominated Beyond CGPA Student Champions to facilitate participation",
    "A short pre-session Student Pulse Survey, enabling us to tailor the session to your students",
    "3&ndash;5 faculty members/counsellors to experience the session alongside students (more faculties are welcome)",
    "A few students willing to share short recorded feedback after the session",
    "Permission for selective photography/video documentation, as per institutional policy and appropriate consent",
    "Institutional Acknowledgement: A brief letter on the institution's letterhead after the session, acknowledging that Beyond CGPA was conducted and mentioning the number of students who attended the workshop",
  ])}

            <p>
              This is not designed to be another motivational lecture. It is designed to make students pause, participate, reflect and leave knowing themselves a little better than when they entered the room.
            </p>

            <p>
              I would be happy to explore bringing Beyond CGPA to your campus.
            </p>

${buildSignature(template, ctx)}`;

  return wrapEmail(
    "Beyond CGPA Proposal",
    body,
    "Beyond CGPA | Happiness Holistic Clinic | Stay Happy, Stay Healthy"
  );
}

/** Life By Design (LBD) proposal email. */
function buildLifeByDesignEmail(template: TemplateKey, ctx: TemplateContext): string {
  const body = `            <p style="margin-top:0;">
              Dear <strong>${escapeHtml(ctx.recipientName)}</strong>,
            </p>
             <p>
            Thank you for taking the time to meet with our representative today. It was a pleasure connecting with you and learning more about <strong>${escapeHtml(ctx.organizationName)}</strong>.
            </p>
            <p>
              Most of us spend years building a life, but rarely stop to ask whether it is the life we consciously chose.
            </p>

            <p>
              I would like to propose <strong>Life By Design</strong>, a 90-minute interactive and reflective workshop for adults aged 30+, designed to help participants step away from the noise of everyday responsibilities and reconnect with what truly matters.
            </p>

            <p>
              The workshop moves through five powerful dimensions: <strong>Clarity, Alignment, Growth, Fulfilment and Impact</strong>, helping participants examine their choices, reconnect with their values and move towards a life that feels more intentional and meaningful.
            </p>

            <p style="margin-bottom:10px;">
              <strong>Workshop Format</strong>
            </p>

${bulletList([
    "Duration: 90 minutes",
    "Age Group: 30 years onwards",
    "Minimum Participation: 50 participants",
    "Interactive, reflective and practical in approach",
    "AV/PPT setup with microphone and sound system",
    "A few participants willing to share short post-session feedback",
    "A brief acknowledgement letter mentioning the number of participants who attended",
  ])}

            <p>
              Life By Design is not about changing your entire life. It is about becoming conscious of the life you are already creating.
            </p>

            <p>
              I would be delighted to bring this experience to your organisation and explore how we can make it meaningful for your participants.
            </p>

${buildSignature(template, ctx)}`;

  return wrapEmail(
    "Life By Design Proposal",
    body,
    "Life By Design | Happiness Holistic Clinic | Stay Happy, Stay Healthy"
  );
}

/** Happiness Reset (HR) corporate proposal email. */
function buildHappinessResetEmail(template: TemplateKey, ctx: TemplateContext): string {
  const body = `            <p style="margin-top:0;">
              Dear <strong>${escapeHtml(ctx.recipientName)}</strong>,
            </p>
             <p>
            Thank you for taking the time to meet with our representative today. It was a pleasure connecting with you and learning more about <strong>${escapeHtml(ctx.organizationName)}</strong>.
            </p>
            <p>
              Your people may still be showing up. But are they showing up at their best?
            </p>

            <p>
              Pressure rarely announces itself. It quietly shows up as mental overload, disengagement, declining creativity, strained teams and eventually, burnout. And burnout is no longer just a people problem. It is a performance problem.
            </p>

            <p>
              I would like to propose <strong>Happiness Reset</strong>, a strategic, highly interactive corporate workshop designed to help employees reset stress patterns, regain clarity and focus, strengthen resilience, reconnect with purpose and build healthier ways of performing at work.
            </p>

            <p>
              The approach moves beyond conventional stress management. Participants learn to <strong>Understand, Regulate, Realign, Reconnect and Rise</strong>, bringing together neuroscience-informed tools with practical workplace application.
            </p>

            <p style="margin-bottom:10px;">
              <strong>Workshop Format</strong>
            </p>

${bulletList([
    "Duration: 4 hours",
    "Minimum Participants: 45",
    "Investment: &#8377;1,000 per participant + GST",
    "Interactive and experiential format",
    "AV/PPT setup with microphone and sound system",
    "Participant feedback after the session",
    "Institutional acknowledgement mentioning the number of participants who attended",
  ])}

            <p>
              The intended shift is simple: better focus, stronger engagement, greater resilience, healthier culture and sustainable performance.
            </p>

            <p>
              Because the strongest organisations don't simply ask, &ldquo;How do we get more from our people?&rdquo; They ask, &ldquo;How do we create people who have more to give?&rdquo;
            </p>

            <p>
              <strong>Happier People. Stronger Teams. Better Business.</strong>
            </p>

            <p>
              I would be delighted to explore bringing Happiness Reset to to your organisation.
            </p>

${buildSignature(template, ctx)}`;

  return wrapEmail(
    "Happiness Reset Proposal",
    body,
    "Happiness Reset | Happiness Holistic Clinic | Stay Happy, Stay Healthy"
  );
}

/** SRIJAN Talks proposal email. */
function buildSrijanEmail(template: TemplateKey, ctx: TemplateContext): string {
  const body = `            <p style="margin-top:0;">
              Dear <strong>${escapeHtml(ctx.recipientName)}</strong>,
            </p>
             <p>
            Thank you for taking the time to meet with our representative today. It was a pleasure connecting with you and learning more about <strong>${escapeHtml(ctx.organizationName)}</strong>.
            </p>
            <p>
              Adolescence doesn't come with a manual.
            </p>

            <p>
              Between 12 and 16, a child is navigating rapid emotional, physical and social changes, often without fully understanding why they feel, react or behave the way they do.
            </p>

            <p>
              Mood swings. Anger. Comparison. Peer pressure. Self-doubt. Changing relationships. Body-image concerns. The need to fit in, and at the same time, the need to find their own identity.
            </p>

            <p>
              This is where <strong>SRIJAN</strong> steps in.
            </p>

            <p>
              SRIJAN is an <strong>Emotional Regulation Program for Adolescents</strong>, designed to help young people understand the changes of adolescence, recognise and regulate their emotions, respond rather than react, and navigate these formative years with greater confidence and self-awareness.
            </p>

            <p>
              The program creates a safe, age-appropriate space where students can understand themselves better while exploring emotional resilience, peer pressure, boundaries, self-esteem and the challenges of growing up.
            </p>

            <p style="margin-bottom:10px;">
              <strong>Session Format</strong>
            </p>

${bulletList([
    "Duration: 45 minutes",
    "Age Group: 12 to 16 years",
    "Minimum Participants: 150 students",
    "Venue: Auditorium is mandatory",
    "Teacher Presence: 5 to 7 teachers throughout the session",
    "AV/PPT setup with microphone and sound system",
    "A few students willing to share short post-session feedback",
    "A brief acknowledgement letter mentioning the number of students who attended",
  ])}

            <p>
              We cannot remove the turbulence of adolescence. But we can teach children how to navigate it.
            </p>

            <p>
              SRIJAN aims to create adolescents who are not just academically prepared, but emotionally aware, emotionally equipped and confident about who they are becoming.
            </p>

            <p>
              I would be delighted to bring SRIJAN to to your school.

            </p>

${buildSignature(template, ctx)}`;

  return wrapEmail(
    "SRIJAN Proposal",
    body,
    "SRIJAN | Happiness Holistic Clinic | Stay Happy, Stay Healthy"
  );
}

/** Build the HTML body for the resolved template. */
function buildEmailHtml(template: TemplateKey, ctx: TemplateContext): string {
  switch (template) {
    case "BEYOND_CGPA":
      return buildBeyondCgpaEmail(template, ctx);
    case "LBD":
      return buildLifeByDesignEmail(template, ctx);
    case "HR":
      return buildHappinessResetEmail(template, ctx);
    case "SRIJAN":
      return buildSrijanEmail(template, ctx);
    case "THANK_YOU":
    default:
      return buildThankYouEmail(template, ctx);
  }
}

interface MailAttachment {
  filename: string;
  content?: Buffer;
  path?: string;
}

/**
 * Resolve one PDF: prefer the local /public copy, otherwise download it from
 * the public site.
 */
async function loadAttachment(
  fileName: string,
  appUrl: string
): Promise<MailAttachment | null> {
  try {
    const localPath = path.join(process.cwd(), "public", fileName);
    if (fs.existsSync(localPath)) {
      console.log(`Attached from local path: ${fileName}`);
      return { filename: fileName, path: localPath };
    }

    const remoteUrl = `${appUrl.replace(/\/+$/, "")}/${fileName}`;
    const response = await fetch(remoteUrl);
    if (response.ok) {
      const buffer = Buffer.from(await response.arrayBuffer());
      console.log(`Attached from URL: ${remoteUrl}`);
      return { filename: fileName, content: buffer };
    }

    console.warn(`PDF not found: ${remoteUrl} Status: ${response.status}`);
    return null;
  } catch (error) {
    console.error(`Error loading PDF ${fileName}:`, error);
    return null;
  }
}

/** Proposal PDF first, clinic profile PDF always last. */
async function buildAttachments(
  template: TemplateKey,
  appUrl: string
): Promise<MailAttachment[]> {
  const fileNames: string[] = [];
  const proposalPdf = TEMPLATE_ATTACHMENT[template];
  if (proposalPdf) {
    fileNames.push(proposalPdf);
  }
  fileNames.push(PROFILE_PDF);

  const attachments: MailAttachment[] = [];
  for (const fileName of fileNames) {
    const attachment = await loadAttachment(fileName, appUrl);
    if (attachment) {
      attachments.push(attachment);
    }
  }
  return attachments;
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

    // Decide which template + attachments to use.
    const { template, error: templateError } = resolveTemplate(
      payload.select_type,
      payload.proposal_type
    );

    if (!template) {
      return NextResponse.json(
        { status: "error", message: templateError || "Unable to resolve email template" },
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

    const context: TemplateContext = {
      recipientName: (payload.recipient_name || "").trim(),
      organizationName: (payload.organization_name || "").trim() || "your organization",
      regardsName: (payload.regards_name || "").trim() || "Dr. Vrushali Saraswat",
      mobile: (payload.mobile || "").trim(),
    };

    const htmlBody = buildEmailHtml(template, context);

    const appUrl = process.env.APP_URL || WEBSITE_URL;
    const attachments = await buildAttachments(template, appUrl);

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
        subject: TEMPLATE_SUBJECT[template],
        html: htmlBody,
        attachments: attachments,
      });

      return NextResponse.json({
        status: "success",
        message: `Email sent successfully to ${recipient}`,
        recipient: recipient,
        cc: ccList,
        template: template,
        subject: TEMPLATE_SUBJECT[template],
        attachments: attachments.map((item) => item.filename),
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
          template: template,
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
    templates: Object.keys(TEMPLATE_SUBJECT),
    timestamp: new Date().toISOString(),
  });
}
