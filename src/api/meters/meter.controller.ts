import { Request, Response } from "express";
import { MeterService } from "../../services/meters/meter.service";
import { getMetersSchema, getMeterByIdSchema } from "./meter.validation";
import { GetMetersQuery } from "./meter.types";
import { ResponseUtil } from "../../utils/response";
import { Logger } from "../../utils/logger";

export class MeterController {
  private meterService: MeterService;

  constructor() {
    this.meterService = new MeterService();
  }

  async getMeters(req: Request, res: Response) {
    try {
      const validatedQuery = getMetersSchema.parse(req.query) as GetMetersQuery;
      const result = await this.meterService.getMeters(validatedQuery);
      Logger.info("Meters retrieved successfully", {
        page: validatedQuery.page,
        limit: validatedQuery.limit,
        filters: {
          device_id: validatedQuery.device_id,
          type: validatedQuery.type,
          search: validatedQuery.search,
        },
      });
      return ResponseUtil.success(res, result, "Meters retrieved successfully");
    } catch (error: any) {
      Logger.error("Failed to retrieve meters", {
        error: error.message,
        query: req.query,
      });

      if (error.name === "ZodError") {
        return ResponseUtil.error(
          res,
          "Invalid query parameters",
          400,
          error.errors
        );
      }

      return ResponseUtil.error(
        res,
        error.message || "Failed to retrieve meters",
        500
      );
    }
  }

  async getMeterById(req: Request, res: Response) {
    try {
      const { id } = getMeterByIdSchema.parse(req.params);
      const meter = await this.meterService.getMeterById(id);
      Logger.info("Meter retrieved successfully", { meterId: id });
      return ResponseUtil.success(res, meter, "Meter retrieved successfully");
    } catch (error: any) {
      Logger.error("Failed to retrieve meter", {
        error: error.message,
        meterId: req.params.id,
      });

      if (error.name === "ZodError") {
        return ResponseUtil.error(res, "Invalid meter ID", 400, error.errors);
      }

      if (error.message === "Meter not found") {
        return ResponseUtil.error(res, "Meter not found", 404);
      }

      return ResponseUtil.error(
        res,
        error.message || "Failed to retrieve meter",
        500
      );
    }
  }

  async getMetersByDevice(req: Request, res: Response) {
    try {
      const deviceId = req.params.deviceId;
      if (!deviceId) {
        throw new Error("Device ID is required");
      }

      const queryParams = { ...req.query, device_id: deviceId };
      const validatedQuery = getMetersSchema.parse(
        queryParams
      ) as GetMetersQuery;
      const result = await this.meterService.getMeters(validatedQuery);

      Logger.info("Meters by device retrieved successfully", {
        deviceId,
        page: validatedQuery.page,
        limit: validatedQuery.limit,
      });
      return ResponseUtil.success(
        res,
        result,
        `Meters for device ${deviceId} retrieved successfully`
      );
    } catch (error: any) {
      Logger.error("Failed to retrieve meters by device", {
        error: error.message,
        deviceId: req.params.deviceId,
      });

      if (error.name === "ZodError") {
        return ResponseUtil.error(
          res,
          "Invalid query parameters",
          400,
          error.errors
        );
      }

      return ResponseUtil.error(
        res,
        error.message || "Failed to retrieve meters by device",
        500
      );
    }
  }

  async getMetersByType(req: Request, res: Response) {
    try {
      const type = parseInt(req.params.type);
      if (isNaN(type)) {
        throw new Error("Invalid meter type");
      }

      const queryParams = { ...req.query, type };
      const validatedQuery = getMetersSchema.parse(
        queryParams
      ) as GetMetersQuery;
      const result = await this.meterService.getMeters(validatedQuery);

      Logger.info("Meters by type retrieved successfully", {
        type,
        page: validatedQuery.page,
        limit: validatedQuery.limit,
      });
      return ResponseUtil.success(
        res,
        result,
        `Meters of type ${type} retrieved successfully`
      );
    } catch (error: any) {
      Logger.error("Failed to retrieve meters by type", {
        error: error.message,
        type: req.params.type,
      });

      if (error.name === "ZodError") {
        return ResponseUtil.error(
          res,
          "Invalid query parameters",
          400,
          error.errors
        );
      }

      return ResponseUtil.error(
        res,
        error.message || "Failed to retrieve meters by type",
        500
      );
    }
  }
}
