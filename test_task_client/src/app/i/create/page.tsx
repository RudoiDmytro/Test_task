'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';

import { recipeService } from '@/services/recipe.service';
import { DASHBOARD_PAGES } from '@/config/pages-url.config';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const createRecipeSchema = z.object({
    name: z.string().min(3, 'Name must be at least 3 characters.'),
    description: z.string().optional(),
    cuisine: z.string().optional(),
    ingredients: z.string().min(3, 'Please list at least one ingredient.'),
    cookingInstructions: z.string().min(10, 'Instructions must be at least 10 characters.'),
    image: z
        .any()
        .optional()
        .refine((files: FileList | undefined) => !files || files.length <= 1, 'Only one image is allowed.')
        .refine(
            (files: FileList | undefined) => !files || files.length === 0 || files?.[0]?.size <= MAX_FILE_SIZE,
            `Max file size is 5MB.`
        ),
});

type CreateRecipeFormValues = z.infer<typeof createRecipeSchema>;

export default function CreateRecipePage() {
    const router = useRouter();
    const queryClient = useQueryClient();

    const form = useForm<CreateRecipeFormValues>({
        resolver: zodResolver(createRecipeSchema),
        defaultValues: {
            name: '',
            description: '',
            cuisine: '',
            ingredients: '',
            cookingInstructions: '',
            image: undefined,
        },
    });

    const createRecipeMutation = useMutation({
        mutationKey: ['create-recipe'],
        mutationFn: (values: CreateRecipeFormValues) => {
            const formData = new FormData();

            formData.append('name', values.name);
            formData.append('description', values.description || '');
            formData.append('cuisine', values.cuisine || '');
            formData.append('cookingInstructions', values.cookingInstructions);

            const ingredientsArray = values.ingredients
                .split(',')
                .map(item => item.trim())
                .filter(Boolean);
            ingredientsArray.forEach(ingredient => {
                formData.append('ingredients[]', ingredient); 
            });

            if (values.image && values.image.length > 0) {
                formData.append('image', values.image[0]);
            }

            return recipeService.create(formData);
        },
        onSuccess: () => {
            toast.success('Recipe created successfully!');
            queryClient.invalidateQueries({ queryKey: ['my-recipes'] });
            queryClient.invalidateQueries({ queryKey: ['recipes'] });
            router.push(DASHBOARD_PAGES.MY_RECIPES);
        },
        onError: (error: any) => {
            const errorMessage = error.response?.data?.message || error.message;
            toast.error(`Creation failed: ${errorMessage}`);
        },
    });

    const imageRef = form.register('image');

    function onSubmit(data: CreateRecipeFormValues) {
        createRecipeMutation.mutate(data);
    }

    return (
        <Card className='max-w-4xl mx-auto'>
            <CardHeader>
                <CardTitle>Create a New Recipe</CardTitle>
                <CardDescription>Fill out the form below to add your recipe.</CardDescription>
            </CardHeader>
            <CardContent>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-6'>
                        <FormField
                            control={form.control}
                            name='name'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Recipe Name</FormLabel>
                                    <FormControl>
                                        <Input placeholder='e.g., Classic Tomato Soup' {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name='description'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder='A short, tasty description...' {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name='cuisine'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Cuisine</FormLabel>
                                    <FormControl>
                                        <Input placeholder='e.g., Italian' {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name='ingredients'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Ingredients</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder='e.g., 5 ripe tomatoes, 1 onion, 2 cloves garlic' {...field} />
                                    </FormControl>
                                    <FormDescription>Please separate ingredients with a comma.</FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name='cookingInstructions'
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Cooking Instructions</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder='1. Sauté onions...' className='min-h-[200px]' {...field} />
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

                        <Button type='submit' disabled={createRecipeMutation.isPending}>
                            {createRecipeMutation.isPending && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
                            Create Recipe
                        </Button>
                    </form>
                </Form>
            </CardContent>
        </Card>
    );
}