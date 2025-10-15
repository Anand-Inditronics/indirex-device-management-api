import { Router } from "express";
import { OtaController } from "./ota.controller";
import { validate } from "../../middleware/validation.middleware";
import { authMiddleware } from "../../middleware/auth.middleware";

const router = Router();
const otaController = new OtaController();

// Upload OTA file (POST /api/ota/)
router.post(
  "/",
  authMiddleware,
  otaController.uploadMiddleware,
  validate,
  otaController.upload.bind(otaController)
);

// Get OTA files list with filtering and pagination (GET /api/ota/)
router.get("/", authMiddleware, otaController.getOta.bind(otaController));

export default router;
