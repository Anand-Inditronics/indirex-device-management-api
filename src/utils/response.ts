import { Response } from 'express';

export interface ApiResponse<T> {
  status: 'success' | 'error';
  data: T | null;
  message: string;
}

export class ResponseUtil {
  static success<T>(res: Response, data: T, message: string = 'Success', statusCode: number = 200) {
    const response: ApiResponse<T> = { status: 'success', data, message };
    return res.status(statusCode).json(response);
  }

  static error(res: Response, message: string = 'An error occurred', statusCode: number = 500, data: any = null) {
    const response: ApiResponse<any> = { status: 'error', data, message };
    return res.status(statusCode).json(response);
  }
}