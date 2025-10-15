import { Router } from "express";
import { MeterController } from "./meter.controller";
import { validate } from "../../middleware/validation.middleware";
import { authMiddleware } from "../../middleware/auth.middleware";

const router = Router();
const meterController = new MeterController();

// All meter routes are protected and require authentication
router.use(authMiddleware);

// GET /api/meters - Get all meters with optional filters
router.get("/", validate, meterController.getMeters.bind(meterController));

// GET /api/meters/:id - Get meter by ID
router.get(
  "/:id",
  validate,
  meterController.getMeterById.bind(meterController)
);

// GET /api/meters/device/:deviceId - Get meters by device ID
router.get(
  "/device/:deviceId",
  validate,
  meterController.getMetersByDevice.bind(meterController)
);

// GET /api/meters/type/:type - Get meters by type
router.get(
  "/type/:type",
  validate,
  meterController.getMetersByType.bind(meterController)
);

export default router;
