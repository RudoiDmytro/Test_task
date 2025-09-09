import { Controller, Get } from '@nestjs/common'
import { UserService } from './user.service'
import { Auth } from 'src/auth/decorators/auth.decorator'
import { Req } from '@nestjs/common'
import { Request } from 'express'

@Controller('user/profile')
export class UserController {
	constructor(private readonly userService: UserService) {}

	@Get('profile')
	@Auth()
	getProfile(@Req() req: Request) {
		return req.user
	}
}
