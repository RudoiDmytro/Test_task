import { recipeService } from '@/services/recipe.service';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Star, ChefHat, Soup } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { DASHBOARD_PAGES } from '@/config/pages-url.config';
import { useAuthContext } from '@/context/AuthContext';
import RecipeClientWrapper from '@/components/RecipeClientWrapper';

export default async function RecipePage({ params }: { params: { id: string } }) {
    const awaitedParams = await params;
    const recipeId = parseInt(awaitedParams.id, 10);

    let recipe;
    try {
        recipe = await recipeService.getById(recipeId);
    } catch (error) {

        return notFound();
    }

    return (
        <div className="max-w-4xl mx-auto py-8">
            <Button asChild variant="outline" className="mb-8">
                <Link href="/">← Back to Recipes</Link>
            </Button>


            <RecipeClientWrapper initialRecipe={recipe} />
        </div>
    );
}