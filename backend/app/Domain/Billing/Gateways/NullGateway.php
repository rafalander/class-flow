<?php

namespace App\Domain\Billing\Gateways;

use App\Domain\Billing\Contracts\PaymentGatewayInterface;
use App\Domain\Billing\Contracts\PaymentGatewayResult;
use App\Domain\Billing\Models\Plan;
use App\Domain\Tenancy\Models\Tenant;
use Illuminate\Http\Request;
use Illuminate\Support\Str;

/**
 * Implementação sem gateway externo real: permite exercitar todo o fluxo de
 * planos/assinaturas/trial internamente antes de plugar um gateway de fato
 * (Stripe, Mercado Pago, etc). Trocar de gateway é uma questão de configuração
 * (services.payment_gateway), não de reescrever regra de negócio.
 */
class NullGateway implements PaymentGatewayInterface
{
    public function createCustomer(Tenant $tenant): string
    {
        return 'null_customer_'.$tenant->id;
    }

    public function createSubscription(Tenant $tenant, Plan $plan, ?string $couponCode = null): PaymentGatewayResult
    {
        return new PaymentGatewayResult(
            status: 'active',
            gatewaySubscriptionId: 'null_sub_'.Str::uuid(),
        );
    }

    public function cancelSubscription(string $gatewaySubscriptionId, bool $atPeriodEnd = true): void
    {
        // Nenhuma chamada externa: cancelamento é refletido diretamente no domínio.
    }

    public function updatePaymentMethod(Tenant $tenant, array $paymentMethodData): void
    {
        // Nenhuma chamada externa.
    }

    public function handleWebhook(Request $request): PaymentGatewayResult
    {
        return new PaymentGatewayResult(status: 'ignored', raw: $request->all());
    }
}
