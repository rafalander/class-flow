<?php

namespace App\Domain\Billing\Contracts;

use App\Domain\Billing\Models\Plan;
use App\Domain\Tenancy\Models\Tenant;
use Illuminate\Http\Request;

interface PaymentGatewayInterface
{
    /**
     * Cria (ou recupera) o cliente do tenant no gateway e retorna o id externo.
     */
    public function createCustomer(Tenant $tenant): string;

    /**
     * Inicia uma assinatura para o tenant em um plano, com cupom opcional.
     */
    public function createSubscription(Tenant $tenant, Plan $plan, ?string $couponCode = null): PaymentGatewayResult;

    /**
     * Cancela a assinatura no gateway (imediatamente ou ao fim do período vigente).
     */
    public function cancelSubscription(string $gatewaySubscriptionId, bool $atPeriodEnd = true): void;

    /**
     * Atualiza o método de pagamento padrão do tenant.
     */
    public function updatePaymentMethod(Tenant $tenant, array $paymentMethodData): void;

    /**
     * Valida e traduz o payload bruto do webhook do gateway em um resultado padronizado.
     */
    public function handleWebhook(Request $request): PaymentGatewayResult;
}
