import {
	Injectable,
	NotFoundException,
	ForbiddenException
} from '@nestjs/common'
import { PrismaService } from 'src/prisma.service'
import { CreateRecipeDto } from './dto/create-recipe.dto'
import { UpdateRecipeDto } from './dto/update-recipe.dto'
import { RateRecipeDto } from './dto/rate-recipe.dto'
import { SearchRecipeDto } from './dto/search-recipe.dto'
import { CreateNoteDto } from './dto/create-note.dto'

import { RecipeResponse, RateRecipeResponse } from 'src/types/recipe.types'
import { Note, Prisma, Rating, Recipe } from '.prisma/client'

type RecipeWithRelations = Recipe & {
	author: { id: string; email: string }
	ratings: Rating[]
	notes?: Note[]
}

@Injectable()
export class RecipesService {
	constructor(private prisma: PrismaService) {}

	async create(
		createRecipeDto: CreateRecipeDto,
		userId: string
	): Promise<Recipe> {
		const createdRecipe: Recipe = await this.prisma.recipe.create({
			data: {
				...createRecipeDto,
				authorId: userId
			}
		})
		return createdRecipe
	}

	async findAll(query: SearchRecipeDto): Promise<RecipeResponse[]> {
		const { name, cuisine, ingredients } = query
		const where: Prisma.RecipeWhereInput = {}

		const searchTerm = query.q
		if (searchTerm) {
			where.OR = [
				{ name: { contains: searchTerm, mode: 'insensitive' } },
				{ cuisine: { contains: searchTerm, mode: 'insensitive' } }
				// This checks if any string in the array contains the search term.
				// This part requires a raw query for partial matching inside an array.
				// For simplicity, let's stick to name and cuisine for the Prisma-only approach.
				// To search ingredients effectively, the raw query from our previous discussion is best.
				// For now, let's keep it simple:
			]
		} else {
			// Fallback to original filtering if 'q' is not used
			if (name) where.name = { contains: name, mode: 'insensitive' }
			if (cuisine) where.cuisine = { equals: cuisine, mode: 'insensitive' }
			if (ingredients) where.ingredients = { hasSome: ingredients }
		}

		const recipes = (await this.prisma.recipe.findMany({
			where,
			include: {
				author: { select: { id: true, email: true } },
				ratings: true
			}
		})) as RecipeWithRelations[]

		return recipes.map(recipe => this._mapRecipeToResponse(recipe))
	}

	async findMyRecipes(userId: string | undefined): Promise<RecipeResponse[]> {
		const recipes = (await this.prisma.recipe.findMany({
			where: { authorId: userId },
			include: {
				author: { select: { id: true, email: true } },
				ratings: true
			}
		})) as RecipeWithRelations[]
		return recipes.map(recipe => this._mapRecipeToResponse(recipe))
	}

	async findOne(id: number, userId?: string): Promise<RecipeResponse> {
		const recipe = await this.prisma.recipe.findUnique({
			where: { id },
			include: {
				author: { select: { id: true, email: true } },
				ratings: true,
				notes: userId ? { where: { userId } } : false
			}
		})

		if (!recipe) {
			throw new NotFoundException(`Recipe with ID ${id} not found`)
		}

		return this._mapRecipeToResponse(recipe as RecipeWithRelations)
	}

	async update(
		id: number,
		updateRecipeDto: UpdateRecipeDto,
		userId: string,
		file?: Express.Multer.File
	) {
		const recipe = await this.prisma.recipe.findUnique({ where: { id } })

		if (!recipe) {
			throw new NotFoundException(`Recipe with ID ${id} not found`)
		}
		if (recipe.authorId !== userId) {
			throw new ForbiddenException('You are not allowed to edit this recipe')
		}

		const dataToUpdate: Prisma.RecipeUpdateInput = { ...updateRecipeDto }

		// If a new file was uploaded, update the imageUrl
		if (file) {
			dataToUpdate.imageUrl = `/uploads/recipes/${file.filename}`
		}

		return this.prisma.recipe.update({
			where: { id },
			data: dataToUpdate
		})
	}

	async remove(id: number, userId: string | undefined): Promise<Recipe> {
		const recipe = await this.findRecipeAndCheckExistence(id)
		if (recipe.authorId !== userId) {
			throw new ForbiddenException('You are not allowed to delete this recipe')
		}

		return this.prisma.recipe.delete({ where: { id } }) as Promise<Recipe>
	}

	async rate(
		recipeId: number,
		rateRecipeDto: RateRecipeDto,
		userId: string
	): Promise<RateRecipeResponse> {
		await this.findRecipeAndCheckExistence(recipeId)

		const rating: Rating = await this.prisma.rating.upsert({
			where: { userId_recipeId: { userId, recipeId } },
			create: { value: rateRecipeDto.rating, userId, recipeId },
			update: { value: rateRecipeDto.rating }
		})

		return { message: 'Recipe rated successfully', rating: rating.value }
	}

	async addOrUpdateNote(
		recipeId: number,
		userId: string,
		createNoteDto: CreateNoteDto
	): Promise<Note> {
		await this.findRecipeAndCheckExistence(recipeId)

		return this.prisma.note.upsert({
			where: { userId_recipeId: { userId, recipeId } },
			create: { content: createNoteDto.content, userId, recipeId },
			update: { content: createNoteDto.content }
		}) as Promise<Note>
	}

	async addImage(
		recipeId: number,
		userId: string | undefined,
		file: Express.Multer.File
	): Promise<Recipe> {
		if (!file) {
			throw new ForbiddenException('Image file is required')
		}
		const recipe = await this.findRecipeAndCheckExistence(recipeId)
		if (recipe.authorId !== userId) {
			throw new ForbiddenException('You are not allowed to edit this recipe')
		}

		const imageUrl = `/uploads/recipes/${file.filename}`

		return this.prisma.recipe.update({
			where: { id: recipeId },
			data: { imageUrl }
		}) as Promise<Recipe>
	}

	private async findRecipeAndCheckExistence(id: number): Promise<Recipe> {
		const recipe = (await this.prisma.recipe.findUnique({
			where: { id }
		})) as RecipeWithRelations
		if (!recipe) {
			throw new NotFoundException(`Recipe with ID ${id} not found`)
		}
		return recipe
	}

	private _mapRecipeToResponse(recipe: RecipeWithRelations): RecipeResponse {
		const { ratings, notes, ...rest } = recipe

		const totalRating = ratings.reduce((acc, r) => acc + r.value, 0)
		const averageRating = ratings.length > 0 ? totalRating / ratings.length : 0

		const personalNote = notes && notes.length > 0 ? notes[0].content : null

		return {
			...rest,
			averageRating: parseFloat(averageRating.toFixed(1)),
			totalRatings: ratings.length,
			personalNote
		}
	}
}
