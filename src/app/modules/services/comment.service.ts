import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CommentService {

  constructor(private http: HttpClient) { }

  
  /**
   * Posting comments on coin
   * @param commentData 
   * @param walletAddress 
   * @returns  
   */
  postComment( walletAddress: string,commentData: FormData,){
    return this.http.post(`${environment.API_BASE_URL}users/post-comments/${walletAddress}`,commentData)
  }

  
  /**
   * Replying to the comment which already exists
   * @param commentData 
   * @param walletAddress 
   * @returns  
   */
    replyComment( walletAddress: string,commentData: FormData){
    return this.http.post(`${environment.API_BASE_URL}users/reply-comments/${walletAddress}`,commentData)
  }

  
  /**
   * Gets comment list
   * @param tokenAddress 
   * @returns comment list 
   */
  getCommentList(tokenAddress: string): Observable<any>{
    return this.http.get(`${environment.API_BASE_URL}users/comments-list/${tokenAddress}`)
  }

  
  /**
   * Used to handle the like and unlike
   * @param commentID 
   * @param userId 
   * @returns like 
   */
  toggleLike(commentID: string, userId: string): Observable<any>{
    const url = `${environment.API_BASE_URL}users/like-comment/${commentID}`;
    const payload = {userId};
    return this.http.patch<any>(url, payload);
  }

  commentLike(mainCommentUserId: any, replyUserId: any){
    return this.http.patch(`${environment.API_BASE_URL}/users/like-comment/${mainCommentUserId}`,replyUserId)
  }


  createReply(tokenAddress: string, parentCommentId: string, text: string) {
  return this.http.post<any>(`${environment.API_BASE_URL}users/reply-comments/${tokenAddress}`, {
    parentCommentId,
    text
  });
}
}
