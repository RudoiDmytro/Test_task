'use client';

import { useQuery } from '@tanstack/react-query';
import { useAuthContext } from '@/context/AuthContext';
import { Recipe } from '@/lib/types';
import { authService } from '@/services/auth.service';
import { recipeService } from '@/services/recipe.service';

import Link from 'next/link';
import { DASHBOARD_PAGES } from '@/config/pages-url.config';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { StarRating } from '@/components/StarRating';
import { ChefHat, Soup, Star } from 'lucide-react';

interface RecipeClientWrapperProps {
    initialRecipe: Recipe;
}

export default function RecipeClientWrapper({ initialRecipe }: RecipeClientWrapperProps) {
    const { isAuth } = useAuthContext();
    const { data: currentUser } = useQuery({
        queryKey: ['profile'],
        queryFn: () => authService.getProfile(),
        enabled: isAuth,
    });

    const { data: recipe } = useQuery({
        queryKey: ['recipe', initialRecipe.id],
        queryFn: () => recipeService.getById(initialRecipe.id),
        initialData: initialRecipe,
    });

    const isAuthor = currentUser?.id === recipe.author.id;
    const canRate = isAuth && !isAuthor;

    return (
        <>
            {isAuthor && (
                <div className="mb-4 flex justify-end">
                    <Button asChild>
                        <Link href={`${DASHBOARD_PAGES.RECIPES_EDIT}/${recipe.id}`}>
                            Edit Recipe
                        </Link>
                    </Button>
                </div>
            )}

            <Card>
                <CardHeader className="p-0">
                    {recipe.imageUrl && (
                        <div className="aspect-video w-full overflow-hidden rounded-t-lg">
                            <img
                                src={`${process.env.NEXT_PUBLIC_API_URL}${recipe.imageUrl}`}
                                alt={recipe.name}
                                className="w-full h-full object-cover"
                            />
                        </div>
                    )}
                </CardHeader>
                <CardContent className="p-6 md:p-8">
                    <h1 className="text-4xl font-bold mb-2">{recipe.name}</h1>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted-foreground mb-6">
                        <div className="flex items-center gap-2">
                            <ChefHat className="h-4 w-4" />
                            <span>By {recipe.author.email}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Soup className="h-4 w-4" />
                            <span>{recipe.cuisine || 'Uncategorized'}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Star className="h-4 w-4" />
                            <span>
                                {recipe.averageRating.toFixed(1)} ({recipe.totalRatings} reviews)
                            </span>
                        </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        <div className="md:col-span-1">
                            <h3 className="font-bold text-xl mb-4 border-b pb-2">Ingredients</h3>
                            <ul className="space-y-2">
                                {recipe.ingredients.map((ing, i) => (
                                    <li key={i}><Badge variant="secondary" className="text-sm font-normal">{ing}</Badge></li>
                                ))}
                            </ul>
                        </div>
                        <div className="md:col-span-2">
                            <h3 className="font-bold text-xl mb-4 border-b pb-2">
                                Cooking Instructions
                            </h3>
                            <div className="prose prose-sm max-w-none whitespace-pre-wrap dark:prose-invert">
                                {recipe.cookingInstructions}
                            </div>
                        </div>
                    </div>

                    {/* RATING SECTION */}
                    <div className="mt-6 border-t pt-6">
                        <h3 className="font-bold text-xl mb-4">Rate this Recipe</h3>
                        {isAuth ? (
                            canRate ? (
                                <StarRating recipeId={recipe.id} canRate={true} />
                            ) : (
                                <p className="text-sm text-muted-foreground">You cannot rate your own recipe.</p>
                            )
                        ) : (
                            <p className="text-sm text-muted-foreground">Please log in to rate this recipe.</p>
                        )}
                    </div>
                </CardContent>
            </Card>
        </>
    );
}