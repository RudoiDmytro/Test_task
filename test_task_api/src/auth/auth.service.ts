import {
	BadRequestException,
	Injectable,
	NotFoundException,
	UnauthorizedException
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { UserService } from 'src/user/user.service'
import { AuthDto } from './dto/auth.dto'
import { verify } from 'argon2'
import { Response } from 'express'
import { SafeUser } from '../types/auth.types'

@Injectable()
export class AuthService {
	constructor(
		private jwt: JwtService,
		private userService: UserService
	) {}

	EXPIRE_DAY_REFRESH_TOKEN = 1
	REFRESH_TOKEN_NAME = 'refreshToken'

	async login(
		dto: AuthDto
	): Promise<{ user: SafeUser; accessToken: string; refreshToken: string }> {
		const found = await this.validateUser(dto)
		const user: SafeUser = {
			id: found.id,
			email: found.email,
			name: found.name
		}

		const tokens = this.issueTokens(user.id)

		return {
			user,
			...tokens
		}
	}

	async register(
		dto: AuthDto
	): Promise<{ user: SafeUser; accessToken: string; refreshToken: string }> {
		const oldUser = await this.userService.findOneByEmail(dto.email)

		if (oldUser) throw new BadRequestException('User already exists')

		const created = await this.userService.createUser(dto)
		const user: SafeUser = {
			id: created.id ?? '',
			email: created.email,
			name: created.name ?? ''
		}

		const tokens = this.issueTokens(user.id)

		return {
			user,
			...tokens
		}
	}

	async getNewTokens(
		refreshToken: string
	): Promise<
		| { user: null }
		| { user: SafeUser; accessToken: string; refreshToken: string }
	> {
		const payload = await this.jwt.verifyAsync<{ id: string }>(refreshToken, {
			secret: process.env.JWT_SECRET
		})
		if (!payload) throw new UnauthorizedException('Invalid refresh token')

		const profile = await this.userService.findOneById(payload.id)

		if (!profile) {
			return { user: null }
		}
		const user: SafeUser = {
			id: profile.id ?? '',
			email: profile.email,
			name: profile.name ?? ''
		}

		const tokens = this.issueTokens(user.id)

		return { user, ...tokens }
	}

	private issueTokens(userId: string): {
		accessToken: string
		refreshToken: string
	} {
		const data = { id: userId }

		const accessToken = this.jwt.sign(data, {
			expiresIn: '1h'
		})

		const refreshToken = this.jwt.sign(data, {
			expiresIn: '7d'
		})

		return { accessToken, refreshToken }
	}

	private async validateUser(
		dto: AuthDto
	): Promise<SafeUser & { password: string }> {
		const user = await this.userService.findOneByEmail(dto.email)

		if (!user) throw new NotFoundException('User not found')

		const isValid = await verify(user.password, dto.password)

		if (!isValid) throw new UnauthorizedException('Invalid password')

		return user
	}

	addRefreshTokenToRespone(res: Response, refreshToken: string) {
		const expiresIn = new Date()

		expiresIn.setDate(expiresIn.getDate() + this.EXPIRE_DAY_REFRESH_TOKEN)

		res.cookie(this.REFRESH_TOKEN_NAME, refreshToken, {
			httpOnly: true,
			domain: 'localhost',
			expires: expiresIn,
			secure: true,
			sameSite: 'none'
		})
	}

	removeRefreshTokenToRespone(res: Response) {
		res.cookie(this.REFRESH_TOKEN_NAME, '', {
			httpOnly: true,
			domain: 'localhost',
			expires: new Date(0),
			secure: true,
			sameSite: 'none'
		})
	}
}
