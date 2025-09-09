'use client';

import { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useRouter, useSearchParams } from 'next/navigation';

import { recipeService } from '@/services/recipe.service';
import { useDebounce } from '@/hooks/useDebounce';

import RecipeCard from '@/components/RecipeCard';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [searchTerm, setSearchTerm] = useState(searchParams.get('q') || '');

  const debouncedSearchTerm = useDebounce(searchTerm, 500);

  const { data: recipes, isLoading, error } = useQuery({
    queryKey: ['recipes', debouncedSearchTerm],
    queryFn: () => recipeService.getAll(debouncedSearchTerm),
  });

  useEffect(() => {
    const current = new URLSearchParams(Array.from(searchParams.entries()));
    if (!debouncedSearchTerm) {
      current.delete('q');
    } else {
      current.set('q', debouncedSearchTerm);
    }
    const query = current.toString() ? `?${current.toString()}` : '';
    router.push(`${window.location.pathname}${query}`);
  }, [debouncedSearchTerm, router, searchParams]);


  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h1 className="text-3xl font-bold">All Recipes</h1>
        <div className="w-full sm:w-64">
          <Input
            type="text"
            placeholder="Search recipes by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
      </div>

      {isLoading && (
        <div className="flex justify-center items-center py-10">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          <p className="ml-4 text-muted-foreground">Loading recipes...</p>
        </div>
      )}

      {error && (
        <div className="text-center text-red-500">
          Error loading recipes: {error.message}
        </div>
      )}

      {!isLoading && !error && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recipes && recipes.length > 0 ? (
            recipes.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} />
            ))
          ) : (
            <p className="col-span-full text-center text-muted-foreground">
              No recipes found.
            </p>
          )}
        </div>
      )}
    </div>
  );
}