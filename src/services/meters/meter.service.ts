import { Repository } from "typeorm";
import { AppDataSource } from "../../config/database";
import { Meter } from "../../database/entities/Meter";
import { GetMetersQuery, MeterListResponse } from "../../api/meters/meter.types";
import { Logger } from "../../utils/logger";

export class MeterService {
  private meterRepository: Repository<Meter>;

  constructor() {
    this.meterRepository = AppDataSource.getRepository(Meter);
  }

  async getMeters(query: GetMetersQuery): Promise<MeterListResponse> {
    const { device_id, ts, type, search, page = 1, limit = 10 } = query;

    const queryBuilder = this.meterRepository.createQueryBuilder("meter");

    // Apply filters
    if (device_id) {
      queryBuilder.andWhere("meter.device_id = :device_id", { device_id });
      Logger.info("Applied device_id filter", { device_id });
    }

    if (ts) {
      const tsDate = new Date(ts);
      queryBuilder.andWhere("meter.ts = :ts", { ts: tsDate });
      Logger.info("Applied timestamp filter", { ts });
    }

    if (type !== undefined) {
      queryBuilder.andWhere("meter.type = :type", { type });
      Logger.info("Applied type filter", { type });
    }

    // Apply search query for device_id (case-insensitive partial matching)
    if (search) {
      queryBuilder.andWhere("meter.device_id ILIKE :search", {
        search: `%${search}%`,
      });
      Logger.info("Applied search filter", { search });
    }

    // Apply pagination
    const offset = (page - 1) * limit;
    queryBuilder.skip(offset).take(limit);

    // Order by timestamp descending (most recent first)
    queryBuilder.orderBy("meter.ts", "DESC");

    // Execute query and get total count
    const [meters, total] = await queryBuilder.getManyAndCount();

    const totalPages = Math.ceil(total / limit);
    const hasNext = page * limit < total;
    const hasPrev = page > 1;

    Logger.info("Meters query executed", {
      total,
      page,
      limit,
      totalPages,
      hasNext,
      hasPrev,
    });

    return {
      meters,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNext,
        hasPrev,
      },
    };
  }

  async getMeterById(id: string): Promise<Meter> {
    const meter = await this.meterRepository.findOne({
      where: { id },
    });

    if (!meter) {
      Logger.error("Meter not found", { meterId: id });
      throw new Error("Meter not found");
    }

    Logger.info("Meter found", { meterId: id });
    return meter;
  }

  async getMetersByDateRange(
    startDate: Date,
    endDate: Date,
    page: number = 1,
    limit: number = 10
  ): Promise<MeterListResponse> {
    const queryBuilder = this.meterRepository.createQueryBuilder("meter");

    queryBuilder
      .where("meter.ts >= :startDate", { startDate })
      .andWhere("meter.ts <= :endDate", { endDate })
      .orderBy("meter.ts", "DESC")
      .skip((page - 1) * limit)
      .take(limit);

    const [meters, total] = await queryBuilder.getManyAndCount();

    Logger.info("Meters by date range query executed", {
      startDate,
      endDate,
      total,
      page,
      limit,
    });

    return {
      meters,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  async getDevicesList(): Promise<string[]> {
    const devices = await this.meterRepository
      .createQueryBuilder("meter")
      .select("DISTINCT meter.device_id", "device_id")
      .getRawMany();

    const deviceIds = devices.map((device) => device.device_id);
    Logger.info("Device list retrieved", { count: deviceIds.length });
    return deviceIds;
  }

  async getMeterTypes(): Promise<number[]> {
    const types = await this.meterRepository
      .createQueryBuilder("meter")
      .select("DISTINCT meter.type", "type")
      .orderBy("meter.type", "ASC")
      .getRawMany();

    const meterTypes = types.map((type) => type.type);
    Logger.info("Meter types retrieved", { types: meterTypes });
    return meterTypes;
  }
}
