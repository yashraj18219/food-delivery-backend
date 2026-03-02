import { Router } from "express";
import { authMiddleware } from "../middleware/authMiddleware.js";
import { getUserById, updateUser, deleteUser } from "../controllers/userController.js";

const router = Router();

router.get("/:id", authMiddleware, getUserById);
router.put("/:id", authMiddleware, updateUser);
router.delete("/:id", authMiddleware, deleteUser);

export default router;

