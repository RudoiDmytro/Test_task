'use client';

import { useQuery } from '@tanstack/react-query';
import { recipeService } from '@/services/recipe.service';
import RecipeCard from '@/components/RecipeCard';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import Link from 'next/link';
import { Pencil, PlusCircle, Trash2 } from 'lucide-react';
import { DASHBOARD_PAGES } from '@/config/pages-url.config';
import { DeleteRecipeDialog } from '@/components/DeleteRecipeDialog';

export default function MyRecipesPage() {
    const { data: recipes, isLoading } = useQuery({
        queryKey: ['my-recipes'],
        queryFn: () => recipeService.getMyRecipes(),
    });

    if (isLoading) return <div>Loading your recipes...</div>;

    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle className="text-2xl">My Recipes</CardTitle>
                    <CardDescription>Manage your created recipes here.</CardDescription>
                </div>
                <Button asChild>
                    <Link href={DASHBOARD_PAGES.CREATE}>
                        <PlusCircle className="mr-2 h-4 w-4" />
                        Create Recipe
                    </Link>
                </Button>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {recipes && recipes.length > 0 ? (
                        recipes.map((recipe) => (
                            <div key={recipe.id} className="flex flex-col gap-2">
                                <RecipeCard recipe={recipe} />
                                <div className="flex gap-2">
                                    <Button asChild variant="secondary" size="sm" className="flex-1">
                                        <Link href={`${DASHBOARD_PAGES.RECIPES_EDIT}/${recipe.id}`}>
                                            <Pencil className="mr-2 h-4 w-4" /> Edit
                                        </Link>
                                    </Button>
                                    <DeleteRecipeDialog recipeId={recipe.id}>
                                        <Button variant="destructive" size="sm">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </DeleteRecipeDialog>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="col-span-full text-center text-muted-foreground pt-10">
                            You haven't created any recipes yet.
                        </p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}