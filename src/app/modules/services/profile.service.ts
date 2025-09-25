import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { BehaviorSubject,Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProfileService {

  constructor(private http: HttpClient) { }
  private profileUpdatedSource = new BehaviorSubject<any>(null);
  profileUpdated$ = this.profileUpdatedSource.asObservable();
  private followingSubject = new BehaviorSubject<boolean>(false);
  following$ = this.followingSubject.asObservable();

  updateProfileData(profile: any) {
    this.profileUpdatedSource.next(profile);
  }
  /**
   * Retrieves user details by their wallet address
   * @param walletAddress The user's wallet address
   * @returns The user's details
   */
  getUserDetailsById(walletAddress: string): Observable<any>{
    return this.http.get(`${environment.API_BASE_URL}users/profile/${walletAddress}`)
  }

/**
 * Retrieves the following status of a user by their user ID.
 * @param userId The ID of the user whose following status is being retrieved.
 * @returns An observable containing the following status data.
 */

  
  getFollowingStatus(userId: any) {
    return this.http.get(`${environment.API_BASE_URL}users/follwers-following/list/${userId}`);
  }
  setFollowingStatus(isFollowing: boolean) {
    this.followingSubject.next(isFollowing);
}

  /**
   * Updates user details by their wallet address
   * @param walletAddress The user's wallet address
   * @param updatedData The data to update
   * @returns The updated user details
   */
  updateUserDetailsById(walletAddress: string, updatedData: FormData): Observable<any>{
    return this.http.patch(`${environment.API_BASE_URL}users/profile/update/${walletAddress}`,updatedData);
  }
/**
 * Follows a user by their user ID.
 */
  following(userId: any,followingId: any) {
    return this.http.post(`${environment.API_BASE_URL}users/user-follow/`, {followingId,userId});
  }

  postCoinsHeld(userId: string, token: string){
    return this.http.post(`${environment.API_BASE_URL}users/coin-held/${userId}`, {token})
  }

  getCoinsHeld(userId: string): Observable<any>{
    return this.http.get<any>(`${environment.API_BASE_URL}users/coin-held-list/${userId}`)
  }
}
