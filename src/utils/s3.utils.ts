import AWS from "aws-sdk";
import { Logger } from "./logger";

export interface S3Config {
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
  bucketName: string;
}

export class S3Service {
  private s3: AWS.S3;
  private bucketName: string;

  constructor() {
    const config: S3Config = {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY!,
      region: process.env.AWS_REGION || "us-east-1",
      bucketName: process.env.S3_BUCKET_NAME!,
    };

    if (!config.accessKeyId || !config.secretAccessKey || !config.bucketName) {
      throw new Error(
        "AWS S3 configuration is incomplete. Please check environment variables."
      );
    }

    this.s3 = new AWS.S3({
      accessKeyId: config.accessKeyId,
      secretAccessKey: config.secretAccessKey,
      region: config.region,
    });

    this.bucketName = config.bucketName;
  }

  async uploadFile(
    key: string,
    buffer: Buffer,
    contentType: string
  ): Promise<AWS.S3.ManagedUpload.SendData> {
    try {
      const params: AWS.S3.PutObjectRequest = {
        Bucket: this.bucketName,
        Key: key,
        Body: buffer,
        ContentType: contentType,
        ServerSideEncryption: "AES256",
      };

      const result = await this.s3.upload(params).promise();
      Logger.info("File uploaded to S3 successfully", {
        bucket: this.bucketName,
        key,
        location: result.Location,
      });

      return result;
    } catch (error: any) {
      Logger.error("S3 upload failed", {
        error: error.message,
        bucket: this.bucketName,
        key,
      });
      throw error;
    }
  }

  async getPresignedUrl(
    key: string,
    expiresIn: number = 3600
  ): Promise<string> {
    try {
      const params = {
        Bucket: this.bucketName,
        Key: key,
        Expires: expiresIn,
      };

      const url = this.s3.getSignedUrl("getObject", params);
      Logger.info("Presigned URL generated", {
        bucket: this.bucketName,
        key,
        expiresIn,
      });

      return url;
    } catch (error: any) {
      Logger.error("Failed to generate presigned URL", {
        error: error.message,
        bucket: this.bucketName,
        key,
      });
      throw error;
    }
  }

  async deleteFile(key: string): Promise<void> {
    try {
      const params = {
        Bucket: this.bucketName,
        Key: key,
      };

      await this.s3.deleteObject(params).promise();
      Logger.info("File deleted from S3", {
        bucket: this.bucketName,
        key,
      });
    } catch (error: any) {
      Logger.error("S3 delete failed", {
        error: error.message,
        bucket: this.bucketName,
        key,
      });
      throw error;
    }
  }

  async fileExists(key: string): Promise<boolean> {
    try {
      await this.s3
        .headObject({
          Bucket: this.bucketName,
          Key: key,
        })
        .promise();
      return true;
    } catch (error: any) {
      if (error.code === "NotFound") {
        return false;
      }
      throw error;
    }
  }

  async getFileMetadata(key: string): Promise<AWS.S3.HeadObjectOutput> {
    try {
      const result = await this.s3
        .headObject({
          Bucket: this.bucketName,
          Key: key,
        })
        .promise();

      return result;
    } catch (error: any) {
      Logger.error("Failed to get file metadata", {
        error: error.message,
        bucket: this.bucketName,
        key,
      });
      throw error;
    }
  }
}
