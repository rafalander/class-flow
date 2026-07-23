<?php

namespace App\Domain\GoogleIntegration\Models;

use App\Models\User;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Support\Facades\Crypt;

class GoogleAccount extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'google_id',
        'access_token_encrypted',
        'refresh_token_encrypted',
        'expires_at',
        'scopes',
    ];

    protected $hidden = [
        'access_token_encrypted',
        'refresh_token_encrypted',
    ];

    protected function casts(): array
    {
        return [
            'expires_at' => 'datetime',
            'scopes' => 'array',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    protected function accessToken(): Attribute
    {
        return Attribute::make(
            get: fn () => $this->access_token_encrypted ? Crypt::decryptString($this->access_token_encrypted) : null,
            set: fn (?string $value) => ['access_token_encrypted' => $value ? Crypt::encryptString($value) : null],
        );
    }

    protected function refreshToken(): Attribute
    {
        return Attribute::make(
            get: fn () => $this->refresh_token_encrypted ? Crypt::decryptString($this->refresh_token_encrypted) : null,
            set: fn (?string $value) => ['refresh_token_encrypted' => $value ? Crypt::encryptString($value) : null],
        );
    }
}
