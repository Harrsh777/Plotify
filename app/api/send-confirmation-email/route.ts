import { NextResponse } from 'next/server';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: Request) {
  try {
    const { email, propertyTitle } = await request.json();

    const { data, error } = await resend.emails.send({
      from: 'Plotify <no-reply@yourdomain.com>',
      to: email,
      subject: 'Your Property Submission - Under Review',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h1 style="color: #4f46e5;">Thank You for Choosing Plotify!</h1>
          <p>We've received your property listing for <strong>${propertyTitle}</strong> and it's now under review by our team.</p>
          
          <p>Our professionals will carefully examine your submission to ensure it meets our quality standards. Once approved, your property will be visible to potential buyers/renters.</p>
          
          <p>You'll receive another email once your property is live on our platform.</p>
          
          <p>If you have any questions, please don't hesitate to contact our support team.</p>
          
          <p>Best regards,<br>The Plotify Team</p>
          
          <div style="margin-top: 20px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
            <p style="font-size: 12px; color: #6b7280;">
              This is an automated message. Please do not reply directly to this email.
            </p>
          </div>
        </div>
      `,
    });

    if (error) {
      return NextResponse.json({ error }, { status: 500 });
    }

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json({ error }, { status: 500 });
  }
}