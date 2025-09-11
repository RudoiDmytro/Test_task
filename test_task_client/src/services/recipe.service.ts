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
    console.log('Create response data:', response.data);
    if (data.get('file')) { 
      await axiosWithAuth.post(`/recipes/${response.data.id}/upload-image`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return response.data;
  },
  
  async update(id: number, data: any) {
    console.log('Update response data:', data.get('file'));
    const response = await axiosWithAuth.patch<Recipe>(`/recipes/${id}`, data);
    if (data.get('file')) { 
      await axiosWithAuth.post(`/recipes/${id}/upload-image`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    return response.data;
  },

  async delete(id: number) {
    const response = await axiosWithAuth.delete(`/recipes/${id}`);
    return response.data;
  },

  async rate(id: number, rating: number) {
    const response = await axiosWithAuth.post(`/recipes/${id}/rate`, { rating });
    return response.data;
  },

};