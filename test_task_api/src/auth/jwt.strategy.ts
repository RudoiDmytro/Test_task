import { Injectable, UnauthorizedException } from '@nestjs/common'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { ConfigService } from '@nestjs/config'
import { UserService } from '../user/user.service'
import { SafeUser } from '../types/auth.types'

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
	constructor(
		private configService: ConfigService,
		private userService: UserService
	) {
		super({
			jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
			ignoreExpiration: true,
			secretOrKey: configService.getOrThrow<string>('JWT_SECRET')
		})
	}

	async validate({ id }: { id: string }): Promise<SafeUser> {
		const profile = await this.userService.findOneById(id)
		if (!profile) {
			throw new UnauthorizedException('User not found')
		}
		const user: SafeUser = {
			id: profile.id,
			email: profile.email,
			name: profile.name
		}
		return user
	}
}
