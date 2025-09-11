'use client';

import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { SubmitHandler, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';

import { IAuthForm } from '@/lib/types';
import { authService } from '@/services/auth.service';

import { Button } from '@/components/ui/button';

import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Loader2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from './ui/card';
import { useAuthContext } from '@/context/AuthContext';

const loginSchema = z.object({
	email: z.email('Invalid email address'),
	password: z.string().min(6, 'Password must be at least 6 characters'),
});

const registerSchema = z.object({
	name: z.string().min(2, 'Username is required'),
	email: z.email('Invalid email address'),
	password: z.string().min(6, 'Password must be at least 6 characters'),
});

export default function AuthPage() {

	const { login } = useAuthContext();

	const [isLoginFrom, setIsLoginForm] = useState(true);
	const { push, refresh } = useRouter();

	const form = useForm<IAuthForm>({
		resolver: zodResolver(isLoginFrom ? loginSchema : registerSchema),
		defaultValues: {
			name: '',
			email: '',
			password: '',
		},
	});

	const { mutate, isPending } = useMutation({
		mutationKey: ['auth'],
		mutationFn: (data: IAuthForm) => authService.main(isLoginFrom ? 'login' : 'register', data),
		onSuccess: (response) => {
			toast.success(`Successfully ${isLoginFrom ? 'logged in' : 'registered'}!`);

			if (response.data.accessToken) {
				login(response.data.accessToken);
			}

			form.reset();
			refresh();
			push('/i');
		},
		onError: (error) => {
			toast.error(error.message || 'An error occurred. Please try again.');
		},
	});

	const onSubmit: SubmitHandler<IAuthForm> = data => mutate(data);

	return (
		<div className='flex min-h-screen items-center justify-center bg-background p-4'>
			<Card className='w-full max-w-sm'>
				<CardHeader>
					<CardTitle className='text-2xl'>
						{isLoginFrom ? 'Login' : 'Create an Account'}
					</CardTitle>
					<CardDescription>
						{isLoginFrom
							? 'Enter your credentials to access your account.'
							: 'Enter your details to get started.'}
					</CardDescription>
				</CardHeader>

				<CardContent>
					<Form {...form}>
						<form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
							{!isLoginFrom && (
								<FormField
									control={form.control}
									name='name'
									render={({ field }) => (
										<FormItem>
											<FormLabel>Username</FormLabel>
											<FormControl>
												<Input placeholder='yourname' {...field} />
											</FormControl>
											<FormMessage />
										</FormItem>
									)}
								/>
							)}

							<FormField
								control={form.control}
								name='email'
								render={({ field }) => (
									<FormItem>
										<FormLabel>Email</FormLabel>
										<FormControl>
											<Input
												placeholder='email@example.com'
												type='email'
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name='password'
								render={({ field }) => (
									<FormItem>
										<FormLabel>Password</FormLabel>
										<FormControl>
											<Input placeholder='******' type='password' {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<Button type='submit' disabled={isPending} className='w-full'>
								{isPending && (
									<Loader2 className='mr-2 h-4 w-4 animate-spin' />
								)}
								{isLoginFrom ? 'Login' : 'Register'}
							</Button>
						</form>
					</Form>
				</CardContent>

				<CardFooter className='flex justify-center text-sm'>
					<p>
						{isLoginFrom
							? "Don't have an account?"
							: 'Already have an account?'}
						<button
							type='button'
							onClick={() => {
								setIsLoginForm(!isLoginFrom);
								form.reset(); // Clear form fields on toggle
							}}
							className='ml-2 font-semibold text-primary underline-offset-4 hover:underline'
						>
							{isLoginFrom ? 'Register' : 'Login'}
						</button>
					</p>
				</CardFooter>
			</Card>
		</div>
	);
}