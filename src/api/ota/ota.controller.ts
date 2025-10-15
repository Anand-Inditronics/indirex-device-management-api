import { Request, Response } from "express";
import { OtaService } from "../../services/ota/ota.services";
import { uploadSchema, getOtaSchema } from "./ota.validation";
import { UploadDto, GetOtaDto } from "./ota.types";
import { ResponseUtil } from "../../utils/response";
import { Logger } from "../../utils/logger";
import multer from "multer";

export class OtaController {
  private otaService: OtaService;
  private upload_mul: multer.Multer;

  constructor() {
    this.otaService = new OtaService();

    // Configure multer in constructor
    const storage = multer.memoryStorage();
    this.upload_mul = multer({
      storage,
      limits: {
        fileSize: 100 * 1024 * 1024, // 100MB limit
      },
      fileFilter: (req, file, cb) => {
        Logger.info("Multer fileFilter", {
          fieldname: file.fieldname,
          originalname: file.originalname,
        });
        cb(null, true);
      },
    });
  }

  // Multer middleware method
  uploadMiddleware = (req: Request, res: Response, next: Function) => {
    const uploadSingle = this.upload_mul.single("file");

    uploadSingle(req, res, (err: any) => {
      if (err) {
        Logger.error("Multer error", { error: err.message, code: err.code });

        if (err instanceof multer.MulterError) {
          switch (err.code) {
            case "LIMIT_FILE_SIZE":
              return ResponseUtil.error(
                res,
                "File too large. Maximum size is 100MB",
                400
              );
            case "LIMIT_UNEXPECTED_FILE":
              return ResponseUtil.error(
                res,
                'Wrong field name. Use "file" as field name',
                400
              );
            default:
              return ResponseUtil.error(
                res,
                `Upload error: ${err.message}`,
                400
              );
          }
        }

        return ResponseUtil.error(res, "File upload failed", 400);
      }

      next();
    });
  };

  async upload(req: Request, res: Response) {
    try {
      // Debug logging
      Logger.info("Upload request received", {
        hasFile: !!req.file,
        fileName: req.file?.originalname,
        bodyKeys: Object.keys(req.body),
        bodyValues: req.body,
        headers: req.headers["content-type"],
      });

      if (!req.file) {
        Logger.error("No file uploaded", {
          body: req.body,
          contentType: req.headers["content-type"],
        });
        throw new Error('No file uploaded. Make sure to use field name "file"');
      }

      if (!req.user?.userId) {
        throw new Error("User not authenticated");
      }

      // Check if user has permission to upload
      if (req.user.role !== "admin" && req.user.role !== "developer") {
        throw new Error(
          "Unauthorized: Only admins and developers can upload OTA files"
        );
      }

      // Manual validation since we can't use the middleware before multer
      if (!req.body.file_version || req.body.file_version.trim() === "") {
        throw new Error("File version is required");
      }

      // Validate file version format
      const fileVersionRegex = /^[a-zA-Z0-9._-]+$/;
      if (!fileVersionRegex.test(req.body.file_version)) {
        throw new Error(
          "File version can only contain alphanumeric characters, dots, hyphens, and underscores"
        );
      }

      if (req.body.file_version.length > 50) {
        throw new Error("File version must be less than 50 characters");
      }

      const uploadDto: UploadDto = {
        file_version: req.body.file_version.trim(),
        file_name: req.file.originalname,
        uploaded_by: req.user.userId,
        file_buffer: req.file.buffer,
      };

      const result = await this.otaService.uploadFile(uploadDto);

      Logger.info("OTA file uploaded successfully", {
        fileName: uploadDto.file_name,
        version: uploadDto.file_version,
        uploadedBy: uploadDto.uploaded_by,
      });

      return ResponseUtil.success(
        res,
        result,
        "OTA file uploaded successfully",
        201
      );
    } catch (error: any) {
      Logger.error("OTA file upload failed", {
        error: error.message,
        fileName: req.file?.originalname,
        uploadedBy: req.user?.userId,
        body: req.body,
      });
      return ResponseUtil.error(
        res,
        error.message || "File upload failed",
        400
      );
    }
  }

  async getOta(req: Request, res: Response) {
    try {
      const validatedData = getOtaSchema.parse(req.query);

      const getOtaDto: GetOtaDto = {
        file_version: validatedData.file_version,
        uploaded_by: validatedData.uploaded_by,
        page: validatedData.page ? parseInt(validatedData.page) : 1,
        limit: validatedData.limit ? parseInt(validatedData.limit) : 10,
        uploaded_date: validatedData.uploaded_date,
        file_name: validatedData.file_name,
      };

      const result = await this.otaService.getOtaFiles(getOtaDto);

      Logger.info("OTA files retrieved successfully", {
        page: getOtaDto.page,
        limit: getOtaDto.limit,
        total: result.total,
      });

      return ResponseUtil.success(
        res,
        result,
        "OTA files retrieved successfully"
      );
    } catch (error: any) {
      Logger.error("OTA files retrieval failed", { error: error.message });
      return ResponseUtil.error(
        res,
        error.message || "Failed to retrieve OTA files",
        400
      );
    }
  }
}
