export interface User {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface AuthLoginResponse extends User, AuthTokens {}

export interface AuthLoginRequest {
  username: string;
  password: string;
  expiresInMins?: number;
}

export interface AuthRefreshRequest {
  refreshToken: string;
  expiresInMins?: number;
}

export interface AuthRefreshResponse {
  accessToken: string;
  refreshToken: string;
}

export interface RegisterUserRequest {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

export interface Product {
  id: number;
  title: string;
  price: number;
  category: string;
  thumbnail: string;
}

export interface ProductsResponse {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

export interface ProductsQuery {
  limit?: number;
  skip?: number;
}
