import { Recipe } from '@/lib/types';
import { axiosClassic, axiosWithAuth } from '../api/interceptors';

export const recipeService = {
  async getAll(searchTerm: string = '') {
    const query = new URLSearchParams();
    if (searchTerm) {
      query.append('q', searchTerm.trim());
    }
    const response = await axiosClassic.get<Recipe[]>(`/recipes?${query.toString()}`);
    return response.data;
  },
  
  async getById(id: number) {
    const response = await axiosClassic.get<Recipe>(`/recipes/${id}`);
    return response.data;
  },

  async getMyRecipes() {
    const response = await axiosWithAuth.get<Recipe[]>('/recipes/my-recipes');
    return response.data;
  },

  async create(data: FormData) { 
    const response = await axiosWithAuth.post('/recipes', data);
    return response.data;
  },
  
  async update(id: number, data: any) {
    const response = await axiosWithAuth.patch<Recipe>(`/recipes/${id}`, data);
    return response.data;
  },

  async rate(id: number, rating: number) {
    const response = await axiosWithAuth.post(`/recipes/${id}/rate`, { rating });
    return response.data;
  },

};