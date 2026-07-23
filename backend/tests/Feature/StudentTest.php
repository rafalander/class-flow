<?php

namespace Tests\Feature;

use App\Domain\Students\Models\Student;
use App\Domain\Tenancy\Models\Tenant;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class StudentTest extends TestCase
{
    use RefreshDatabase;

    public function test_professor_consegue_listar_apenas_alunos_do_proprio_tenant(): void
    {
        $tenant = Tenant::factory()->create();
        $user = User::factory()->create(['tenant_id' => $tenant->id]);
        Student::factory()->for($tenant)->count(2)->create();

        $outroTenant = Tenant::factory()->create();
        Student::factory()->for($outroTenant)->create();

        $response = $this->actingAs($user)->getJson('/api/students');

        $response->assertOk();
        $this->assertCount(2, $response->json('data'));
    }

    public function test_professor_consegue_cadastrar_um_aluno(): void
    {
        $tenant = Tenant::factory()->create();
        $user = User::factory()->create(['tenant_id' => $tenant->id]);

        $response = $this->actingAs($user)->postJson('/api/students', [
            'name' => 'João da Silva',
            'email' => 'joao@example.com',
            'guardian_name' => 'Maria da Silva',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.name', 'João da Silva')
            ->assertJsonPath('data.status', 'active');
        $this->assertDatabaseHas('students', [
            'tenant_id' => $tenant->id,
            'name' => 'João da Silva',
        ]);
    }

    public function test_cadastro_exige_nome(): void
    {
        $tenant = Tenant::factory()->create();
        $user = User::factory()->create(['tenant_id' => $tenant->id]);

        $response = $this->actingAs($user)->postJson('/api/students', []);

        $response->assertInvalid(['name']);
    }

    public function test_professor_consegue_atualizar_um_aluno_do_proprio_tenant(): void
    {
        $tenant = Tenant::factory()->create();
        $user = User::factory()->create(['tenant_id' => $tenant->id]);
        $student = Student::factory()->for($tenant)->create(['status' => 'active']);

        $response = $this->actingAs($user)->putJson("/api/students/{$student->id}", [
            'status' => 'inactive',
        ]);

        $response->assertOk()->assertJsonPath('data.status', 'inactive');
    }

    public function test_professor_nao_consegue_ver_aluno_de_outro_tenant(): void
    {
        $tenant = Tenant::factory()->create();
        $user = User::factory()->create(['tenant_id' => $tenant->id]);

        $outroTenant = Tenant::factory()->create();
        $studentDeOutroTenant = Student::factory()->for($outroTenant)->create();

        $this->actingAs($user)
            ->getJson("/api/students/{$studentDeOutroTenant->id}")
            ->assertNotFound();
    }

    public function test_professor_consegue_remover_um_aluno(): void
    {
        $tenant = Tenant::factory()->create();
        $user = User::factory()->create(['tenant_id' => $tenant->id]);
        $student = Student::factory()->for($tenant)->create();

        $this->actingAs($user)
            ->deleteJson("/api/students/{$student->id}")
            ->assertNoContent();

        $this->assertDatabaseMissing('students', ['id' => $student->id]);
    }

    public function test_rotas_de_alunos_exigem_autenticacao(): void
    {
        $this->getJson('/api/students')->assertUnauthorized();
    }
}
