import { IsArray, IsOptional, IsString } from 'class-validator'
import { Transform } from 'class-transformer'

export class SearchRecipeDto {
	@IsOptional()
	@IsString()
	name?: string

	@IsOptional()
	@IsString()
	cuisine?: string

	@IsOptional()
	@IsArray()
	@Transform(({ value }: { value: string }) =>
		typeof value === 'string'
			? value.split(',').map(item => item.trim().toLowerCase())
			: value
	)
	ingredients?: string[]

	@IsOptional()
	@IsString()
	q?: string
}
