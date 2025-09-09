import Link from 'next/link';
import { Recipe } from '@/lib/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Star } from 'lucide-react';

interface Props {
    recipe: Recipe;
}

export default function RecipeCard({ recipe }: Props) {
    return (
        <Link href={`/i/recipes/${recipe.id}`} className="outline-none" scroll={false}>
            <Card className="h-full overflow-hidden transition-all hover:scale-[1.02] hover:shadow-lg">
                <CardHeader className="p-0">
                    <div className="aspect-video overflow-hidden">
                        {recipe.imageUrl ? (
                            <img
                                src={`${process.env.NEXT_PUBLIC_API_URL}${recipe.imageUrl}`}
                                alt={recipe.name}
                                className="w-full h-full object-cover"
                            />
                        ) : (
                            <div className="w-full h-full bg-secondary flex items-center justify-center text-muted-foreground">
                                No Image
                            </div>
                        )}
                    </div>
                </CardHeader>
                <CardContent className="p-4">
                    <CardTitle className="text-xl mb-2 truncate">{recipe.name}</CardTitle>
                    <p className="text-sm text-muted-foreground">
                        Cuisine: {recipe.cuisine || 'N/A'}
                    </p>
                </CardContent>
                <CardFooter className="p-4 pt-0 flex items-center gap-2">
                    <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                    <span className="font-semibold">{recipe.averageRating.toFixed(1)}</span>
                    <span className="text-xs text-muted-foreground">({recipe.totalRatings} reviews)</span>
                </CardFooter>
            </Card>
        </Link>
    );
}