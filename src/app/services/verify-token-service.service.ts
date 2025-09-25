import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class VerifyTokenServiceService {

    constructor(private http: HttpClient) { }


    /**
     * Get the Creator details
     * @returns 
     */
    getCreatorDetails(){
        return this.http.get<any>(`${environment.API_BASE_URL}users/creator-of-the-month`);
    }


    /**
     * Get the verified token details
     * @returns 
     */
    getVerifiedTokens(){
      return this.http.get<any>(`${environment.API_BASE_URL}users/verified-tokens`);
    }

   /**
    * Get all token details 
    * Also filter the token details.  like is pancake list token, search token  name and set the page limit
    * @param params 
    * @returns 
    */ 
  getAllTokens(params: {
      createdAt?: string;
      isListed?: boolean;
      search?: string;
      limit?: number;
      page?: number;
    } = {}): Observable<any> {
      return this.http.get<any>(`${environment.API_BASE_URL}users/token-list`, {
        params: {
          ...(params.createdAt && { createdAt: params.createdAt }),
          ...(params.isListed !== undefined && { isListed: params.isListed.toString() }),
          ...(params.search && { search: params.search }),
          ...(params.limit && { limit: params.limit.toString() }),
          ...(params.page && { page: params.page.toString() })
        }
      });
  }


    /**
     * Get Trending Token
     */
    gettrendingToken(){
      return this.http.get<any>(`${environment.API_BASE_URL}users/trending-tokens`);
    }



   /**
    * Get all token details 
    * Also filter the token details.  like is pancake list token, search token  name and set the page limit
    * @param params 
    * @returns 
    */ 
  getAllNewTokens(params: {
      filter?: string;
      createdAt?: string;
      isListed?: boolean;
      search?: string;
      limit?: number;
      page?: number;
    } = {}): Observable<any> {
      return this.http.get<any>(`${environment.API_BASE_URL}users/new-token-list`, {
        params: {
          ...(params.filter && { filter: params.filter }),
          ...(params.createdAt && { createdAt: params.createdAt }),
          ...(params.isListed !== undefined && { isListed: params.isListed.toString() }),
          ...(params.search && { search: params.search }),
          ...(params.limit && { limit: params.limit.toString() }),
          ...(params.page && { page: params.page.toString() })
        }
      });
  }
}
