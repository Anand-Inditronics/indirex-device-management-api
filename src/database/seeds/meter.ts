import { AppDataSource } from "../../config";
import { Meter } from "../entities/Meter";
import { Logger } from "../../utils/logger";

export const seedMeters = async () => {
  try {
    const meterRepository = AppDataSource.getRepository(Meter);
    const existingMeters = await meterRepository.find();

    if (existingMeters.length === 0) {
      const metersToSeed = [
        {
          device_id: "M00001013",
          ts: new Date(),
          type: 1,
          details: { manufacturer: "Company A", model: "Model X" },
        },
        {
          device_id: "M00001014",
          ts: new Date(),
          type: 2,
          details: { manufacturer: "Company B", model: "Model Y" },
        },
      ];

      await meterRepository.save(metersToSeed);
      Logger.info("Seeded meters data");
    } else {
      Logger.info("Meters data already exists");
    }
  } catch (error:any) {
    Logger.error("Error seeding meters data", error);
  }
};
