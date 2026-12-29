import { sendJson } from "@/api/http";

export type EnquiryPayload = {
  name: string;
  phone: string;
  remarks: string;
};

export type EnquiryResult = {
  id: string;
  name: string;
  phone: string;
  remarks: string;
  emailed: boolean;
  created_at: string;
};

export async function submitEnquiry(body: EnquiryPayload) {
  return sendJson<EnquiryResult>("/enquiries", "post", body);
}
