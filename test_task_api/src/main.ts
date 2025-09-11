import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'
import { ValidationPipe } from '@nestjs/common'
import { NestExpressApplication } from '@nestjs/platform-express'
import { join } from 'path'
import * as cookieParser from 'cookie-parser'
import * as express from 'express'

async function bootstrap() {
	const app = await NestFactory.create<NestExpressApplication>(AppModule)
	app.setGlobalPrefix('api')

	app.use(cookieParser())
	app.enableCors({
		origin: ['http://localhost:3000'],
		credentials: true,
		exposedHeaders: 'set-cookie'
	})

	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			transform: true,
			transformOptions: {
				enableImplicitConversion: true
			}
		})
	)
	app.use(express.json({ limit: '10mb' }))
	app.use(express.urlencoded({ limit: '10mb', extended: true }))

	app.useStaticAssets(join(process.cwd(), 'uploads'), {
		prefix: '/api/uploads/'
	})

	await app.listen(4200)
}

void bootstrap()
