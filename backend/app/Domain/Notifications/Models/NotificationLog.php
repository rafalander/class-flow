<?php

namespace App\Domain\Notifications\Models;

use App\Domain\Tenancy\Concerns\BelongsToTenant;
use App\Domain\Tenancy\Models\Tenant;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class NotificationLog extends Model
{
    use BelongsToTenant, HasFactory;

    protected $table = 'notifications_log';

    protected $fillable = [
        'tenant_id',
        'recipient_type',
        'recipient_id',
        'channel',
        'type',
        'payload',
        'status',
        'scheduled_for',
        'sent_at',
    ];

    protected function casts(): array
    {
        return [
            'payload' => 'array',
            'scheduled_for' => 'datetime',
            'sent_at' => 'datetime',
        ];
    }

    public function tenant(): BelongsTo
    {
        return $this->belongsTo(Tenant::class);
    }
}
