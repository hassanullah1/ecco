import { NextResponse } from 'next/server'
import { verifyToken } from './lib/auth'

export function middleware(request) {
  const token = request.cookies.get('token')?.value

  // Define routes that require authentication
  const protectedRoutes = ['/profile', '/checkout', '/dashboard']
  const isProtectedRoute = protectedRoutes.some(route => 
    request.nextUrl.pathname.startsWith(route)
  )

  if (isProtectedRoute && !token) {
    return NextResponse.redirect(new URL('/account', request.url))
  }

  if (token) {
    try {
      verifyToken(token)
      // If user is authenticated and trying to access account page, redirect to home
      if (request.nextUrl.pathname === '/account') {
        return NextResponse.redirect(new URL('/', request.url))
      }
    } catch (error) {
      // Invalid token, clear it and redirect to login
      const response = NextResponse.redirect(new URL('/account', request.url))
      response.cookies.set('token', '', { maxAge: 0 })
      return response
    }
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/profile', '/checkout', '/dashboard', '/account'],
}