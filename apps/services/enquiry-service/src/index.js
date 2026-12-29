import { createEnquiryController } from "./controllers/enquiryController.js";
import { createEnquiryRoutes } from "./routes/enquiry.js";
import { createEnquiryService } from "./services/enquiryService.js";

export function createEnquiryRouter({ db, settings, mailer }) {
  const enquiryService = createEnquiryService(db, settings || {}, mailer);
  return createEnquiryRoutes(createEnquiryController(enquiryService));
}

export { createEnquiryService } from "./services/enquiryService.js";
export { createEnquiryMailer, escapeHtml, isSmtpConfigured, buildEnquiryEmail } from "./mailer.js";
