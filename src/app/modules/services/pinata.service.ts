import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PinataService {

  constructor(private http: HttpClient) { }

  
  /**
   * Uploads file to ipfs
   * @param file 
   * @returns file to ipfs 
   */
  uploadFileToIPFS(file: File): Observable<any>{
    const formData = new FormData();
    formData.append('file', file);

    const headers = new HttpHeaders({
      'pinata_api_key': environment.PINATA_KEY,
      'pinata_secret_api_key': environment.PINATA_SECRET
    });

    return this.http.post(`${environment.PINATA_URL}`, formData, { headers });
  }

  uploadJSONToIPFS(jsonData: any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'pinata_api_key': environment.PINATA_KEY,
      'pinata_secret_api_key': environment.PINATA_SECRET
    });

    return this.http.post(`${environment.PINATA_URL_JSON}`, jsonData, { headers });
  }
}