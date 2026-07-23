<?php

namespace Tests\Feature;

use App\Domain\Tenancy\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_professor_pode_se_cadastrar_criando_um_tenant(): void
    {
        $response = $this->postJson('/api/auth/register', [
            'tenant_name' => 'Escola Teste',
            'name' => 'Rafael',
            'email' => 'rafael@teste.com',
            'password' => 'senha1234',
            'password_confirmation' => 'senha1234',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.email', 'rafael@teste.com')
            ->assertJsonPath('user.role', 'owner')
            ->assertJsonPath('user.tenant.name', 'Escola Teste');

        $this->assertDatabaseCount('tenants', 1);
        $this->assertAuthenticated();
    }

    public function test_nao_permite_cadastro_com_email_duplicado(): void
    {
        $tenant = Tenant::factory()->create();
        User::factory()->create(['tenant_id' => $tenant->id, 'email' => 'ja@existe.com']);

        $response = $this->postJson('/api/auth/register', [
            'tenant_name' => 'Outra Escola',
            'name' => 'Outro',
            'email' => 'ja@existe.com',
            'password' => 'senha1234',
            'password_confirmation' => 'senha1234',
        ]);

        $response->assertInvalid(['email']);
    }

    public function test_professor_pode_fazer_login_com_credenciais_corretas(): void
    {
        $tenant = Tenant::factory()->create();
        $user = User::factory()->create([
            'tenant_id' => $tenant->id,
            'email' => 'login@teste.com',
            'password' => 'senha1234',
        ]);

        $response = $this->postJson('/api/auth/login', [
            'email' => 'login@teste.com',
            'password' => 'senha1234',
        ]);

        $response->assertOk()->assertJsonPath('user.email', $user->email);
        $this->assertAuthenticatedAs($user);
    }

    public function test_login_falha_com_senha_incorreta(): void
    {
        $tenant = Tenant::factory()->create();
        User::factory()->create([
            'tenant_id' => $tenant->id,
            'email' => 'login@teste.com',
            'password' => 'senha-correta',
        ]);

        $response = $this->postJson('/api/auth/login', [
            'email' => 'login@teste.com',
            'password' => 'senha-errada',
        ]);

        $response->assertInvalid(['email']);
        $this->assertGuest();
    }

    public function test_usuario_autenticado_consegue_ver_e_encerrar_a_propria_sessao(): void
    {
        $tenant = Tenant::factory()->create();
        $user = User::factory()->create(['tenant_id' => $tenant->id]);

        $this->actingAs($user)
            ->getJson('/api/auth/me')
            ->assertOk()
            ->assertJsonPath('user.id', $user->id);

        $this->actingAs($user)
            ->postJson('/api/auth/logout')
            ->assertNoContent();
    }

    public function test_rotas_protegidas_exigem_autenticacao(): void
    {
        $this->getJson('/api/auth/me')->assertUnauthorized();
    }
}
