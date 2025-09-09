import { createParamDecorator, ExecutionContext } from '@nestjs/common'
import type { Request } from 'express'
import { SafeUser } from 'src/types/auth.types'

export const CurrentUser = createParamDecorator(
	(data: keyof SafeUser | undefined, ctx: ExecutionContext) => {
		const req = ctx.switchToHttp().getRequest<Request & { user?: SafeUser }>()
		const user = req.user

		if (!user) return null

		return data ? user[data] : user
	}
)
