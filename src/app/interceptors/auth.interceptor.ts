import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../environments/environment'; // update as needed

const PROTECTED_ENDPOINTS = [
  'users/profile/',
  'users/profile/update/',
  'users/post-comments/',
  'users/reply-comments/',
  'users/like-comment/',
  'users/user-follow',
  'users/follwers-following/list/',
  'users/referal-list'
];

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = localStorage.getItem('token');

  const isProtected = PROTECTED_ENDPOINTS.some(endpoint =>
    req.url.startsWith(`${environment.API_BASE_URL}${endpoint}`)
  );

  if (token && isProtected) {
    const authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
    return next(authReq);
  }

  return next(req);
};

