import { useParams } from "react-router-dom"
import { AuthView } from "@daveyplate/better-auth-ui"

export default function AuthPage() {
    const { pathname } = useParams()

    return (
        <main className="relative min-h-screen w-full flex flex-col justify-center items-center overflow-hidden">
            {/* Animated Gradient Background */}
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 animate-gradient-xy">
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.1),transparent_50%)]" />
            </div>

            {/* Floating Orbs */}
            <div className="absolute top-20 left-20 w-72 h-72 bg-purple-400/30 rounded-full blur-3xl animate-pulse" />
            <div className="absolute bottom-20 right-20 w-96 h-96 bg-indigo-400/30 rounded-full blur-3xl animate-pulse delay-1000" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-pink-400/20 rounded-full blur-3xl animate-pulse delay-500" />

            {/* Content Container */}
            <div className="relative z-10 w-full max-w-md px-6 py-8">
                {/* Logo/Brand Section */}
                <div className="text-center mb-8 animate-fade-in">
                    <h1 className="text-4xl font-bold text-white mb-2 drop-shadow-lg">
                        Welcome Back
                    </h1>
                    <p className="text-white/80 text-sm">
                        {pathname === 'sign-in' ? 'Sign in to continue to your account' : 'Create an account to get started'}
                    </p>
                </div>

                {/* Auth Card with Glassmorphism */}
                <div className="backdrop-blur-xl bg-white/10 rounded-2xl shadow-2xl border border-white/20 p-8 animate-fade-in auth-container">
                    <AuthView
                        pathname={pathname}
                        classNames={{
                            base: "auth-view-custom"
                        }}
                    />
                </div>

                {/* Footer Links */}
                <div className="mt-6 text-center animate-fade-in">
                    <p className="text-white/70 text-sm">
                        {pathname === 'sign-in' ? (
                            <>
                                Don't have an account?{' '}
                                <a href="/auth/sign-up" className="text-white font-semibold hover:underline transition-all">
                                    Sign up
                                </a>
                            </>
                        ) : (
                            <>
                                Already have an account?{' '}
                                <a href="/auth/sign-in" className="text-white font-semibold hover:underline transition-all">
                                    Sign in
                                </a>
                            </>
                        )}
                    </p>
                </div>
            </div>

            {/* Bottom Decoration */}
            <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
        </main>
    )
}