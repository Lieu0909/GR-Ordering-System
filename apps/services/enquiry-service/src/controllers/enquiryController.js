import { requestMeta } from "../../../utils-services/src/http.js";

export function createEnquiryController(enquiryService) {
  return {
    async create(req, res) {
      res.status(201).json(await enquiryService.create(req.body ?? {}, requestMeta(req), req.auth));
    },
  };
}
