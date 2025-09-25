import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { io, Socket } from 'socket.io-client';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class SocketService {
  private socket: Socket;
  private readonly SOCKET_URL = `${environment.SOCKET_URL}`;

  constructor() {
    this.socket = io(this.SOCKET_URL);
    
  }

  connectWithCoinAddress(coinAddress: string): void {
    const urlWithCoin = `${this.SOCKET_URL}?coinAddress=${coinAddress}`;
    this.socket = io(urlWithCoin);
  }

/**
 * Emits an event with the specified name and data to the socket server.
 * 
 * @param eventName - The name of the event to emit.
 * @param data - The data to send with the event.
 */
  emitEvent(eventName: string, data: any): void {
    this.socket.on(eventName, data);
  }

/**
  * Determines whether comment created on and Listen for the comment
  * @returns comment created 
  */
  onCommentCreated(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('comment_created', (data) => {
        observer.next(data);
      });

      // return () => this.socket.off('COMMENT_CREATED');
    });
  }

/**
  * Listen for when a comment is liked
  * @returns comment liked
  */
  onCommentLiked(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('like_comment', (data) => {
        observer.next(data);
      });
    });
  }

  
  /**
   * Listens for buy token
   * @returns for buy token 
   */
  listenForBuyToken(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('token_events', (data) => {
        observer.next(data);
        console.log('Data from socket: ', data);
      })
    });
  }

  
  /**
   * Listens for sell token
   * @returns for sell token 
   */
  listenForSellToken(): Observable<any> {
    return new Observable(observer => {
      this.socket.on('token_events', (data) => {
        observer.next(data);
      });
    })
  }

  /**
   * Emit the 'like_comment' event when a comment is liked/unliked
   * @param userId
   * @param commentId
   * @param isLiked
   */
  emitLikeComment(userId: string, commentId: string, isLiked: boolean): void {
    this.socket.emit('like_comment', { userId, commentId, isLiked });
  }

  listingTrades(): Observable<any>{
    return new Observable(observer => {
      this.socket.on('trade_token', (data) => {
        observer.next(data);
      })
    })
  }

  /**
   * Disconnects socket service
   */
  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
    }
  }
}