'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

import { recipeService } from '@/services/recipe.service';
import { DASHBOARD_PAGES } from '@/config/pages-url.config';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';

const updateRecipeSchema = z.object({
    name: z.string().min(3, 'Name is required'),
    description: z.string().optional(),
    cuisine: z.string().optional(),
    ingredients: z.string().min(3, 'Please list at least one ingredient.'),
    cookingInstructions: z.string().min(10, 'Instructions must be at least 10 characters.'),
    image: z.instanceof(FileList).optional(),
});

type UpdateRecipeFormValues = z.infer<typeof updateRecipeSchema>;

export default function EditRecipePage() {
    const { id } = useParams();
    const recipeId = parseInt(id as string, 10);
    const router = useRouter();
    const queryClient = useQueryClient();

    const { data: recipe, isLoading: isLoadingRecipe } = useQuery({
        queryKey: ['recipe', recipeId],
        queryFn: () => recipeService.getById(recipeId),
        enabled: !!recipeId,
    });

    const form = useForm<UpdateRecipeFormValues>({
        resolver: zodResolver(updateRecipeSchema),
    });

    useEffect(() => {
        if (recipe) {
            form.reset({
                name: recipe.name,
                description: recipe.description || '',
                cuisine: recipe.cuisine || '',
                ingredients: recipe.ingredients.join(', '),
                cookingInstructions: recipe.cookingInstructions,
            });
        }
    }, [recipe, form]);

    const { mutate, isPending } = useMutation({
        mutationFn: (formData: FormData) => recipeService.update(recipeId, formData),
        onSuccess: () => {
            toast.success('Recipe updated successfully!');
            queryClient.invalidateQueries({ queryKey: ['recipe', recipeId] });
            queryClient.invalidateQueries({ queryKey: ['recipes'] });
            queryClient.invalidateQueries({ queryKey: ['my-recipes'] });
            router.push(`/i/recipes/${recipeId}`);
        },
        onError: (error) => toast.error(`Update failed: ${error.message}`),
    });

    const imageRef = form.register('image');

    const handleFormSubmit = (data: UpdateRecipeFormValues) => {
        const formData = new FormData();

        formData.append('name', data.name);
        formData.append('description', data.description || '');
        formData.append('cuisine', data.cuisine || '');
        formData.append('cookingInstructions', data.cookingInstructions);

        const ingredientsArray = data.ingredients
            .split(',')
            .map(item => item.trim())
            .filter(Boolean);
        ingredientsArray.forEach(ingredient => {
            formData.append('ingredients[]', ingredient);
        });

        if (data.image && data.image.length > 0) {
            formData.append('file', data.image[0]);
        }
        mutate(formData);
    };


    if (isLoadingRecipe) return <Loader2 className="mx-auto my-10 h-8 w-8 animate-spin" />;

    return (
        <Card className="max-w-4xl mx-auto">
            <CardHeader>
                <CardTitle>Edit Recipe</CardTitle>
                <CardDescription>Update the details of your recipe below.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Recipe Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder="e.g., Classic Tomato Soup" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="A short, tasty description..." {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="cuisine"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Cuisine</FormLabel>
                                    <FormControl>
                                        <Input placeholder="e.g., Italian" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="ingredients"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Ingredients</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="e.g., 5 ripe tomatoes, 1 onion, 2 cloves garlic" {...field} />
                                    </FormControl>
                                    <FormDescription>
                                        Please separate ingredients with a comma.
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="cookingInstructions"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Cooking Instructions</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="1. Sauté onions..." className="min-h-[200px]" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name='image'
                            render={() => (
                                <FormItem>
                                    <FormLabel>Recipe Image</FormLabel>
                                    <FormControl>
                                        <Input
                                            type='file'
                                            accept='image/*'
                                            {...imageRef}
                                        />
                                    </FormControl>
                                    <FormDescription>Optional. Max file size: 5MB.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <Button type="submit" disabled={isPending}>
                            {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Save Changes
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}