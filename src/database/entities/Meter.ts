import { Entity, Column, PrimaryGeneratedColumn } from "typeorm";

@Entity()
export class Meter {
  @PrimaryGeneratedColumn("uuid")
    id!: string;

  @Column()
  device_id!: string;

  @Column({ type: "timestamp" })
  ts!: Date;

  @Column()
  type!: number;

  @Column({ type: "jsonb" })
  details!: object; // or Record<string, any> for more flexibility
}
