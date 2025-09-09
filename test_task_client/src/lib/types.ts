export interface Author {
  id: string;
  email: string;
}

export interface Recipe {
  id: number;
  name: string;
  description: string | null;
  cuisine: string | null;
  imageUrl: string | null;
  ingredients: string[];
  cookingInstructions: string;
  author: Author;
  averageRating: number;
  totalRatings: number;
  personalNote: string | null;
  createdAt: string;
}

export interface SessionUser {
  id: number;
  email: string;
  accessToken: string;
}

export interface IAuthForm {
	email: string
	name?: string
	password: string
}

export interface IUser {
	id: string
	email: string
	name?: string
}

export interface IAuthResponse {
	accessToken: string
	user: IUser
}

export type TypeUserForm = Omit<IUser, 'id'> & { password: string | undefined }
