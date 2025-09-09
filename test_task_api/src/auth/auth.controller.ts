import {
	Body,
	Controller,
	HttpCode,
	Post,
	Req,
	Res,
	UnauthorizedException,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { AuthService } from './auth.service'
import { AuthDto } from './dto/auth.dto'
import { Request, Response } from 'express'

@Controller('auth')
export class AuthController {
	constructor(private readonly authService: AuthService) {}

	@UsePipes(new ValidationPipe())
	@HttpCode(200)
	@Post('login')
	async login(@Body() dto: AuthDto, @Res({ passthrough: true }) res: Response) {
		const result = await this.authService.login(dto)
		this.authService.addRefreshTokenToRespone(res, result.refreshToken)
		return { user: result.user, accessToken: result.accessToken }
	}

	@UsePipes(new ValidationPipe())
	@HttpCode(200)
	@Post('register')
	async register(
		@Body() dto: AuthDto,
		@Res({ passthrough: true }) res: Response
	) {
		const result = await this.authService.register(dto)
		this.authService.addRefreshTokenToRespone(res, result.refreshToken)
		return { user: result.user, accessToken: result.accessToken }
	}

	@HttpCode(200)
	@Post('login/access-token')
	async getNewTokens(
		@Req() req: Request & { cookies?: Record<string, string | undefined> },
		@Res({ passthrough: true }) res: Response
	) {
		const cookies = (req.cookies || {}) as Record<string, string | undefined>
		const refreshTokenFromCookies: string | undefined =
			cookies[this.authService.REFRESH_TOKEN_NAME]

		if (!refreshTokenFromCookies) {
			this.authService.removeRefreshTokenToRespone(res)
			throw new UnauthorizedException('Refresh cookie not passed')
		}

		const tokensResult = await this.authService.getNewTokens(
			refreshTokenFromCookies
		)
		if (!('refreshToken' in tokensResult) || !tokensResult.refreshToken) {
			this.authService.removeRefreshTokenToRespone(res)
			throw new UnauthorizedException('Invalid refresh token or user not found')
		}
		this.authService.addRefreshTokenToRespone(res, tokensResult.refreshToken)
		return { user: tokensResult.user, accessToken: tokensResult.accessToken }
	}

	@HttpCode(200)
	@Post('logout')
	logout(@Res({ passthrough: true }) res: Response) {
		this.authService.removeRefreshTokenToRespone(res)
		return true
	}
}
