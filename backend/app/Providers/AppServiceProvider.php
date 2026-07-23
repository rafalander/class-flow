<?php

namespace App\Providers;

use App\Domain\Billing\Contracts\PaymentGatewayInterface;
use App\Domain\Billing\Gateways\NullGateway;
use App\Domain\Tenancy\Support\CurrentTenant;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->singleton(CurrentTenant::class);

        $this->app->bind(PaymentGatewayInterface::class, match (config('services.payment_gateway')) {
            default => NullGateway::class,
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Models vivem em App\Domain\{Contexto}\Models\* em vez de App\Models\*,
        // então o resolver padrão (baseado no namespace) nunca encontraria as
        // factories. Resolve pelo nome curto da classe contra database/factories/.
        Factory::guessFactoryNamesUsing(
            fn (string $modelName) => 'Database\\Factories\\'.class_basename($modelName).'Factory'
        );
    }
}
