// meter.types.ts
export interface MeterDto {
  device_id: string;
  ts: Date;
  type: number;
  details: Record<string, any>;
}

export interface GetMetersQuery {
  device_id?: string;
  ts?: string;
  type?: number;
  search?: string;
  page?: number;
  limit?: number;
}

export interface MeterListResponse {
  meters: MeterDto[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}
