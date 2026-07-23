<?php

namespace App\Domain\Billing\Contracts;

readonly class PaymentGatewayResult
{
    public function __construct(
        public string $status,
        public ?string $gatewaySubscriptionId = null,
        public ?string $eventType = null,
        public array $raw = [],
    ) {
    }
}
