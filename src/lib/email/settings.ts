// The contact forms send through EmailJS with these settings, which Next.js writes into the code when
// the site is built. A build without them has no way to send anything, so both forms stay hidden and
// visitors use the email and phone links instead. Adding the settings in Vercel's project settings and
// redeploying brings the forms back.
export const EMAILJS = {
  serviceId: process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID ?? "",
  templateId: process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID ?? "",
  copyTemplateId: process.env.NEXT_PUBLIC_EMAILJS_CONFIRMATION_TEMPLATE_ID ?? "",
  publicKey: process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY ?? "",
};

export const FORMS_CAN_SEND = Boolean(EMAILJS.serviceId && EMAILJS.templateId && EMAILJS.publicKey);
