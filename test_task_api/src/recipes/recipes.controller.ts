import {
	Controller,
	Get,
	Post,
	Body,
	Param,
	Req,
	ParseIntPipe,
	Query,
	UseInterceptors,
	UploadedFile,
	Delete,
	Patch
} from '@nestjs/common'
import { FileInterceptor } from '@nestjs/platform-express'
import { RecipesService } from './recipes.service'
import { CreateRecipeDto } from './dto/create-recipe.dto'
import { UpdateRecipeDto } from './dto/update-recipe.dto'
import { RateRecipeDto } from './dto/rate-recipe.dto'
import { CreateNoteDto } from './dto/create-note.dto'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { multerOptions } from './config/multer-config'
import { SearchRecipeDto } from './dto/search-recipe.dto'
import { Request } from 'express'

@Controller('recipes')
export class RecipesController {
	constructor(private readonly recipesService: RecipesService) {}

	@Auth()
	@Post()
	create(@Body() createRecipeDto: CreateRecipeDto, @Req() req: Request) {
		const userId: string = req.user!.id
		return this.recipesService.create(createRecipeDto, userId)
	}

	@Get()
	findAll(@Query() query: SearchRecipeDto) {
		return this.recipesService.findAll(query)
	}

	@Auth()
	@Get('my-recipes')
	findMyRecipes(@Req() req: Request) {
		const userId: string | undefined = req.user?.id
		return this.recipesService.findMyRecipes(userId)
	}

	@Get(':id')
	findOne(@Param('id', ParseIntPipe) id: number) {
		return this.recipesService.findOne(id)
	}

	@Auth()
	@Patch(':id')
	@UseInterceptors(FileInterceptor('file', multerOptions))
	update(
		@Param('id', ParseIntPipe) id: number,
		@Body() updateRecipeDto: UpdateRecipeDto,
		@Req() req: Request,
		@UploadedFile() file: Express.Multer.File
	) {
		const userId: string = req.user!.id
		return this.recipesService.update(id, updateRecipeDto, userId, file)
	}

	@Auth()
	@Delete(':id')
	remove(@Param('id', ParseIntPipe) id: number, @Req() req: Request) {
		const userId: string | undefined = req.user?.id
		return this.recipesService.remove(id, userId)
	}

	@Auth()
	@Post(':id/rate')
	rate(
		@Param('id', ParseIntPipe) id: number,
		@Body() rateRecipeDto: RateRecipeDto,
		@Req() req: Request
	) {
		const userId: string = req.user!.id
		return this.recipesService.rate(id, rateRecipeDto, userId)
	}
	@Auth()
	@Post(':id/notes')
	addOrUpdateNote(
		@Param('id', ParseIntPipe) id: number,
		@Req() req: Request,
		@Body() createNoteDto: CreateNoteDto
	) {
		const userId: string = req.user!.id
		return this.recipesService.addOrUpdateNote(id, userId, createNoteDto)
	}

	@Auth()
	@Post(':id/upload-image')
	@UseInterceptors(FileInterceptor('file', multerOptions))
	uploadImage(
		@Param('id', ParseIntPipe) id: number,
		@Req() req: Request,
		@UploadedFile() file: Express.Multer.File
	) {
		const userId: string | undefined = req.user?.id
		return this.recipesService.addImage(id, userId, file)
	}
}
