import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, Subject } from 'rxjs';
import { environment } from '../../environments/environment';
import { TokenFilter } from '../enums/token-filter';

@Injectable({
  providedIn: 'root'
})
export class TokenService {

  private dataFromToken = new Subject<any>();

  constructor(private http: HttpClient) { }

  /**
   * getToken Details 
   * @param _id 
   * @param userId 
   * @param followers 
   * @param size 
   * @returns 
   */
  public getToken(_id: string, userId: string, followers: boolean, size: string): Observable<any> {
    let params = new HttpParams()
      .set('followers', String(followers)) // Convert boolean to string
      .set('size', size);

    // Only add `userId` if `followers` is true
    if (followers) {
        params = params.set('userId', userId);
    }

    return this.http.get<any>(`${environment.API_BASE_URL}users/tokens/${_id}`, { params });
  }

  /**
   * Get complete trade
   * @returns 
   */
  public getCompleteTrade(){
    return this.http.get<any>(`${environment.API_BASE_URL}users/new-tokens`);
  }
  

  getAllUserTokenList(
    id?: string,
    filter?: TokenFilter,
    search?: string,
    page: number = 1,
    limit: number = 16,
    sort: boolean = false // Default value set to false
  ): Observable<any> {
    let url = `${environment.API_BASE_URL}users/tokens`;
  
    // Ensure search parameter is always added as 'search=' even when it's empty
    url += `?search=${search ?? ''}`;
  
    // Add filter parameter if provided and not 'NEWEST'
    if (filter && filter !== TokenFilter.NEWEST) {
      url += `&filter=${filter}`;
    }
  
    // Add other query parameters
    url += `&page=${page}&limit=${limit}`;
  
    // Add id parameter if provided
    if (id) {
      url += `&id=${id}`;
    }
  
    // Add sort parameter
    url += `&sort=${sort}`;
  
    return this.http.get<any>(url);
  }

  /**
   * Set token data
   * @param data 
   */

  setTokenData(data: any): void {
    this.dataFromToken.next(data);
  }
  
  /**
   * Get token data
   * @param tokenAddress 
   * @returns 
   */
  getTokenData(tokenAddress: string): Observable<any> {
    return this.dataFromToken.asObservable();
  }

  /**
   * Gets top meme coin
   * @returns 
   */
  getTopMemeCoin(): Observable<any>{
    return this.http.get<any>(`${environment.API_BASE_URL}users/token/top-meme-coin`);
  }
  
  /**
   * Gets top bonding curve
   * @returns 
   */
  getTopBonding(): Observable<any>{
    return this.http.get<any>(`${environment.API_BASE_URL}users/top-bonding-curve`);
  }

  /**
   * getReferralList 
   * @returns 
   */
  getReferralList(): Observable<any> {
  return this.http.get<any>(`${environment.API_BASE_URL}users/referal-list`);
  }

  
}
