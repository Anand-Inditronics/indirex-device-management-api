export interface UploadDto {
  file_version: string;
  file_name: string;
  uploaded_by: string;
  file_buffer: Buffer;
}

export interface GetOtaDto {
  file_version?: string;
  uploaded_by?: string;
  page?: number;
  limit?: number;
  uploaded_date?: string;
  file_name?: string;
}

export interface OtaFileResponse {
  id: string;
  file_version: string;
  file_name: string;
  uploaded_date: Date;
  uploaded_by: string;
}
