<?php

namespace App\Domain\Tenancy\Middleware;

use App\Domain\Tenancy\Support\CurrentTenant;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class ResolveTenant
{
    public function __construct(private readonly CurrentTenant $currentTenant)
    {
    }

    public function handle(Request $request, Closure $next): Response
    {
        if ($request->user()) {
            $this->currentTenant->set($request->user()->tenant_id);
        }

        return $next($request);
    }
}
