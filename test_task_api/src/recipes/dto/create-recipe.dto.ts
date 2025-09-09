import {
	IsString,
	IsNotEmpty,
	IsArray,
	ArrayMinSize,
	IsOptional
} from 'class-validator'

export class CreateRecipeDto {
	@IsString()
	@IsNotEmpty()
	name: string

	@IsString()
	@IsOptional()
	description?: string

	@IsString()
	@IsOptional()
	cuisine?: string

	@IsArray()
	@ArrayMinSize(1)
	@IsString({ each: true })
	ingredients: string[]

	@IsString()
	@IsNotEmpty()
	cookingInstructions: string
}
