'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { recipeService } from '@/services/recipe.service';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Loader2 } from 'lucide-react';
import router from 'next/router';
import { DASHBOARD_PAGES } from '@/config/pages-url.config';

interface DeleteRecipeDialogProps {
    recipeId: number;
    onSuccess?: () => void;
    children: React.ReactNode;
}

export function DeleteRecipeDialog({ recipeId, onSuccess, children }: DeleteRecipeDialogProps) {
    const queryClient = useQueryClient();

    const { mutate, isPending } = useMutation({
        mutationFn: () => recipeService.delete(recipeId),
        onSuccess: () => {
            toast.success('Recipe deleted successfully!');
            queryClient.invalidateQueries({ queryKey: ['my-recipes'] });
            queryClient.invalidateQueries({ queryKey: ['recipes'] });
            if (onSuccess) {
                onSuccess();
            }
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to delete recipe.');
        },
    });

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete your
                        recipe and remove its data from our servers.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={() => mutate()} disabled={isPending}>
                        {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Continue
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}