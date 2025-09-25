import { HttpStatusCode } from "@angular/common/http";


export interface ApiResponse {
    data: any;
    message: string;
    status_code: HttpStatusCode;
    status: boolean;
}