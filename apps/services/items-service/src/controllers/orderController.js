import { httpError, requestMeta } from "../../../utils-services/src/http.js";

export function createOrderController(orderService) {
  return {
    async list(req, res) {
      res.json(await orderService.list(req.query ?? {}));
    },
    async nextReceipt(req, res) {
      res.json(await orderService.peekNextReceipt(req.query.pickup_date));
    },
    async get(req, res) {
      res.json(await orderService.get(req.params.id));
    },
    async create(req, res) {
      res.status(201).json(await orderService.create(req.body ?? {}, requestMeta(req)));
    },
    async update(req, res) {
      res.json(await orderService.update(req.params.id, req.body ?? {}, requestMeta(req)));
    },
    async changeStatus(req, res) {
      const status = req.body?.status;
      if (!status) throw httpError(400, "status is required");
      res.json(await orderService.changeStatus(req.params.id, status, requestMeta(req)));
    },
    async changePayment(req, res) {
      const paymentStatus = req.body?.payment_status;
      if (!paymentStatus) throw httpError(400, "payment_status is required");
      res.json(await orderService.changePayment(req.params.id, paymentStatus, requestMeta(req)));
    },
    async remove(req, res) {
      res.json(await orderService.remove(req.params.id, requestMeta(req)));
    },
  };
}
