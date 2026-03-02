import { Router } from "express";
import { authMiddleware, requireRole } from "../middleware/authMiddleware.js";
import {
  createOrder,
  getOrdersByUser,
  getOrdersForDeliveryPartner,
  getAvailableOrdersForDelivery,
  getOrderById,
  updateOrderStatus,
  assignOrderToSelf,
  deleteOrder,
} from "../controllers/orderController.js";

const router = Router();

router.use(authMiddleware);

router.post("/", createOrder);
router.get("/", getOrdersByUser);
router.get("/delivery/assigned", requireRole(["Delivery Partner"]), getOrdersForDeliveryPartner);
router.get("/delivery/available", requireRole(["Delivery Partner"]), getAvailableOrdersForDelivery);
router.get("/:id", getOrderById);
router.patch("/:id/status", updateOrderStatus);
router.patch("/:id/assign", requireRole(["Delivery Partner"]), assignOrderToSelf);
router.delete("/:id", deleteOrder);

export default router;

