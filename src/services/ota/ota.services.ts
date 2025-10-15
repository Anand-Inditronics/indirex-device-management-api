import { Repository } from "typeorm";
import { OTA } from "../../database/entities/OTA";
import { User } from "../../database/entities/User";
import { AppDataSource } from "../../config/database";
import { Logger } from "../../utils/logger";
import { UploadDto, GetOtaDto, OtaFileResponse } from "../../api/ota/ota.types";
import { S3Service } from "../../utils/s3.utils";

export class OtaService {
  private otaRepository: Repository<OTA>;
  private userRepository: Repository<User>;
  private s3Service: S3Service;

  constructor() {
    this.otaRepository = AppDataSource.getRepository(OTA);
    this.userRepository = AppDataSource.getRepository(User);
    this.s3Service = new S3Service();
  }

  async uploadFile(dto: UploadDto): Promise<OtaFileResponse> {
    const { file_version, file_name, uploaded_by, file_buffer } = dto;

    // Check if user exists
    const user = await this.userRepository.findOneBy({ id: uploaded_by });
    if (!user) {
      Logger.error("User not found", { userId: uploaded_by });
      throw new Error("User not found");
    }

    // Check if file version already exists
    const existingFile = await this.otaRepository.findOneBy({ file_version });
    if (existingFile) {
      Logger.error("File version already exists", { file_version });
      throw new Error("File version already exists");
    }

    try {
      // Generate S3 key
      const s3Key = `ota-files/${file_version}/${file_name}`;

      // Upload to S3
      await this.s3Service.uploadFile(
        s3Key,
        file_buffer,
        "application/octet-stream"
      );

      // Create OTA record
      const otaFile = this.otaRepository.create({
        file_version,
        file_name,
        uploaded_date: new Date(),
        uploaded_by,
      });

      await this.otaRepository.save(otaFile);

      Logger.info("OTA file uploaded successfully", {
        fileId: otaFile.id,
        file_version,
        file_name,
        uploaded_by,
        s3Key,
      });

      return {
        id: otaFile.id,
        file_version: otaFile.file_version,
        file_name: otaFile.file_name,
        uploaded_date: otaFile.uploaded_date,
        uploaded_by: otaFile.uploaded_by,
      };
    } catch (error: any) {
      Logger.error("Failed to upload OTA file", {
        error: error.message,
        file_version,
        file_name,
        uploaded_by,
      });
      throw new Error(`Failed to upload file: ${error.message}`);
    }
  }

  async getOtaFiles(
    dto: GetOtaDto
  ): Promise<{ files: OtaFileResponse[]; total: number }> {
    const {
      file_version,
      uploaded_by,
      page = 1,
      limit = 10,
      uploaded_date,
      file_name,
    } = dto;

    const queryBuilder = this.otaRepository
      .createQueryBuilder("ota")
      .skip((page - 1) * limit)
      .take(limit)
      .orderBy("ota.uploaded_date", "DESC");

    // Apply filters
    if (file_version) {
      queryBuilder.andWhere("ota.file_version LIKE :file_version", {
        file_version: `%${file_version}%`,
      });
    }

    if (uploaded_by) {
      queryBuilder.andWhere("ota.uploaded_by = :uploaded_by", { uploaded_by });
    }

    if (file_name) {
      queryBuilder.andWhere("ota.file_name LIKE :file_name", {
        file_name: `%${file_name}%`,
      });
    }

    if (uploaded_date) {
      const date = new Date(uploaded_date);
      const nextDate = new Date(date);
      nextDate.setDate(date.getDate() + 1);

      queryBuilder.andWhere(
        "ota.uploaded_date >= :startDate AND ota.uploaded_date < :endDate",
        {
          startDate: date,
          endDate: nextDate,
        }
      );
    }

    const [files, total] = await queryBuilder.getManyAndCount();

    const fileResponses: OtaFileResponse[] = files.map((file) => ({
      id: file.id,
      file_version: file.file_version,
      file_name: file.file_name,
      uploaded_date: file.uploaded_date,
      uploaded_by: file.uploaded_by,
    }));

    Logger.info("OTA files retrieved", {
      page,
      limit,
      total,
      filters: { file_version, uploaded_by, file_name, uploaded_date },
    });

    return {
      files: fileResponses,
      total,
    };
  }
}
