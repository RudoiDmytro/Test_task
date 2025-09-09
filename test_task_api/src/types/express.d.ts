import { ModelUser } from './user.types'

declare global {
	namespace Express {
		interface Request {
			user?: ModelUser
		}
	}
}
