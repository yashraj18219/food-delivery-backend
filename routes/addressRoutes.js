import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import {
  createAddress,
  getAddressesByUser,
  updateAddress,
  deleteAddress,
} from "../controllers/addressController.js";

const router = Router();

router.use(authMiddleware);

router.post("/", createAddress);
router.get("/", getAddressesByUser);
router.patch("/:id", updateAddress);
router.delete("/:id", deleteAddress);

export default router;
