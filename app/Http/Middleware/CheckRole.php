<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class CheckRole
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     * @param  string  $role
     */
    public function handle(Request $request, Closure $next, string $role): Response
    {
        $user = $request->user();

        if (!$user) {
            return response()->json(['message' => 'Unauthenticated'], 401);
        }

        $requiredRole = strtolower(trim($role));
        $userRole = strtolower(trim((string) $user->role));

        if ($userRole === $requiredRole) {
            return $next($request);
        }

        $hasProfileForRequiredRole = match ($requiredRole) {
            'doctor' => $user->doctor()->exists(),
            'patient' => $user->patient()->exists(),
            default => false,
        };

        if (!$hasProfileForRequiredRole) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return $next($request);
    }
}
