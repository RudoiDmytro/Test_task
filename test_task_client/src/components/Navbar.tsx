'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from './ui/button';
import { useAuthContext } from '@/context/AuthContext';
import { DASHBOARD_PAGES } from '@/config/pages-url.config';

export default function Navbar() {
    const { isAuth, logout } = useAuthContext();
    const router = useRouter();

    const handleLogout = () => {
        logout();
        router.refresh()
        router.push(DASHBOARD_PAGES.HOME);
    };

    return (
        <nav className="bg-background border-b sticky top-0 z-50">
            <div className="container mx-auto flex h-16 items-center justify-between px-4">
                <Link href={DASHBOARD_PAGES.HOME} className="text-xl font-bold">
                    RecipeApp
                </Link>
                <div className="flex items-center space-x-4">
                    {isAuth ? (
                        <>
                            <Button variant="ghost" asChild>
                                <Link href={DASHBOARD_PAGES.MY_RECIPES}>My Recipes</Link>
                            </Button>
                            <Button asChild>
                                <Link href={DASHBOARD_PAGES.CREATE}>New Recipe</Link>
                            </Button>
                            <Button variant="outline" onClick={handleLogout}>
                                Logout
                            </Button>
                        </>
                    ) : (
                        <Button asChild>
                            <Link href="/auth">Login / Register</Link>
                        </Button>
                    )}
                </div>
            </div>
        </nav>
    );
}