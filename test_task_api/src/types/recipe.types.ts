export type RecipeResponse = {
	averageRating: number
	totalRatings: number
	personalNote: string | null
	id: number
	name: string
	description: string | null
	cuisine: string | null
	ingredients: string[]
	cookingInstructions: string
	imageUrl: string | null
	createdAt: Date
	updatedAt: Date
	author: {
		id: string
		email: string
	}
}

export type RateRecipeResponse = {
	message: string
	rating: number
}
