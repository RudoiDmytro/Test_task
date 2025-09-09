import { diskStorage } from 'multer'
import { extname } from 'path'

export const multerOptions = {
	storage: diskStorage({
		destination: './uploads/recipes',
		filename: (req, file, cb) => {
			const randomName = Array(32)
				.fill(null)
				.map(() => Math.round(Math.random() * 16).toString(16))
				.join('')
			return cb(null, `${randomName}${extname(file.originalname)}`)
		}
	}),
	fileFilter: (req, file, cb) => {
		if (!file.originalname.match(/\.(jpg|jpeg|png|gif)$/)) {
			return cb(new Error('Only image files are allowed!'), false) as string
		}
		cb(null, true)
	},
	limits: {
		fileSize: 1024 * 1024 * 5
	}
}
