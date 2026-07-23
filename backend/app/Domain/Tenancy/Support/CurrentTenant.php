<?php

namespace App\Domain\Tenancy\Support;

class CurrentTenant
{
    private ?int $id = null;

    public function set(?int $tenantId): void
    {
        $this->id = $tenantId;
    }

    public function id(): ?int
    {
        return $this->id;
    }
}
