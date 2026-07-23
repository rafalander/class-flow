<?php

namespace App\Domain\Billing\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PaymentGatewayEvent extends Model
{
    use HasFactory;

    protected $fillable = [
        'gateway',
        'event_type',
        'gateway_event_id',
        'payload',
        'processed_at',
        'status',
    ];

    protected function casts(): array
    {
        return [
            'payload' => 'array',
            'processed_at' => 'datetime',
        ];
    }
}
