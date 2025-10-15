import {Entity,PrimaryGeneratedColumn,Column} from "typeorm";

@Entity()
export class OTA {
  @PrimaryGeneratedColumn("uuid")
    id!: string;

  @Column()
    file_version!: string;

  @Column()
    file_name!: string;

  @Column({ type: "timestamp" })
    uploaded_date!: Date;

  @Column()
    uploaded_by!: string;
}



    