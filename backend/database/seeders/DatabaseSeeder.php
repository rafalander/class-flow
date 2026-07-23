<?php

namespace Database\Seeders;

use App\Domain\Billing\Models\Plan;
use App\Domain\Tenancy\Models\Tenant;
use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database com dados mínimos para desenvolvimento local.
     */
    public function run(): void
    {
        Plan::query()->firstOrCreate(
            ['slug' => 'starter'],
            [
                'name' => 'Starter',
                'price' => 49.90,
                'billing_interval' => 'monthly',
                'max_students' => 30,
                'features' => ['google_meet', 'lembretes_email'],
                'is_active' => true,
            ]
        );

        $tenant = Tenant::factory()->create([
            'name' => 'Professor Demo',
            'slug' => 'professor-demo',
            'status' => 'trialing',
        ]);

        User::factory()->create([
            'tenant_id' => $tenant->id,
            'name' => 'Professor Demo',
            'email' => 'demo@classflow.com.br',
            'role' => 'owner',
        ]);
    }
}
