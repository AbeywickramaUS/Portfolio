export const contactEmail = "umeshashehani23@gmail.com";

export function gmailComposeHref(message = "") {
  const subject = encodeURIComponent("Question from your portfolio");
  const body = message.trim() ? `&body=${encodeURIComponent(message.trim())}` : "";
  return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(contactEmail)}&su=${subject}${body}`;
}
