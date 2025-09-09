'use client';

import { useState } from 'react';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { recipeService } from '@/services/recipe.service';
import { toast } from 'sonner';

interface StarRatingProps {
    recipeId: number;
    initialRating?: number;
    canRate: boolean;
}

export function StarRating({ recipeId, canRate }: StarRatingProps) {
    const [hoverRating, setHoverRating] = useState(0);
    const queryClient = useQueryClient();

    const { mutate, isPending } = useMutation({
        mutationFn: (rating: number) => recipeService.rate(recipeId, rating),
        onSuccess: () => {
            toast.success('Thanks for your rating!');
            queryClient.invalidateQueries({ queryKey: ['recipe', recipeId] });
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Failed to submit rating.');
        },
    });

    const handleRate = (rating: number) => {
        if (!canRate || isPending) return;
        mutate(rating);
    };

    return (
        <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <Star
                    key={star}
                    className={cn(
                        'h-6 w-6',
                        canRate ? 'cursor-pointer' : 'cursor-not-allowed',
                        hoverRating >= star ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300',
                    )}
                    onMouseEnter={() => canRate && setHoverRating(star)}
                    onMouseLeave={() => canRate && setHoverRating(0)}
                    onClick={() => handleRate(star)}
                />
            ))}
        </div>
    );
}