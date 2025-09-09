import { Injectable } from '@nestjs/common'
import { hash } from 'argon2'
import { AuthDto } from 'src/auth/dto/auth.dto'
import { PrismaService } from 'src/prisma.service'
import { UserDto } from './dto/user.dto'
import { ModelUser } from '../types/user.types'

@Injectable()
export class UserService {
	constructor(private prisma: PrismaService) {}

	findOneById(id: string): Promise<ModelUser | null> {
		return this.prisma.user.findUnique({
			where: { id }
		}) as Promise<ModelUser | null>
	}

	findOneByEmail(email: string): Promise<ModelUser | null> {
		return this.prisma.user.findUnique({
			where: { email }
		}) as Promise<ModelUser | null>
	}

	async findProfile(
		id: string
	): Promise<{ user: Omit<ModelUser, 'password'> | null }> {
		const profile = await this.findOneById(id)

		if (!profile) {
			return { user: null }
		}

		const { id: userId, email, name } = profile
		return {
			user: { id: userId, email, name } as Omit<ModelUser, 'password'>
		}
	}

	async createUser(dto: AuthDto): Promise<ModelUser> {
		const user = {
			email: dto.email,
			name: '',
			password: await hash(dto.password)
		}

		return this.prisma.user.create({ data: user }) as Promise<ModelUser>
	}

	async updateUser(
		id: string,
		dto: UserDto
	): Promise<Omit<ModelUser, 'id' | 'password'>> {
		let data = dto

		if (dto.password) data = { ...dto, password: await hash(dto.password) }

		return this.prisma.user.update({
			where: { id },
			data,
			select: {
				email: true,
				name: true
			}
		}) as Promise<Omit<ModelUser, 'id' | 'password'>>
	}
}
