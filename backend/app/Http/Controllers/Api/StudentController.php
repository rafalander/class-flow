<?php

namespace App\Http\Controllers\Api;

use App\Domain\Students\Models\Student;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreStudentRequest;
use App\Http\Requests\UpdateStudentRequest;
use App\Http\Resources\StudentResource;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Illuminate\Http\Response;

class StudentController extends Controller
{
    public function index(Request $request): AnonymousResourceCollection
    {
        $students = Student::query()
            ->when($request->string('search')->trim()->isNotEmpty(), fn ($query) => $query->where(
                'name', 'like', '%'.$request->string('search')->trim().'%'
            ))
            ->when($request->filled('status'), fn ($query) => $query->where('status', $request->string('status')))
            ->orderBy('name')
            ->paginate(20);

        return StudentResource::collection($students);
    }

    public function store(StoreStudentRequest $request): StudentResource
    {
        // "status" tem default no banco, mas Eloquent::create() não reflete
        // defaults de coluna no model em memória — sem isso, a resposta
        // desse endpoint devolveria status null até o registro ser
        // buscado de novo.
        $student = Student::create([
            ...$request->validated(),
            'status' => $request->validated('status', 'active'),
        ]);

        return StudentResource::make($student);
    }

    public function show(int $student): StudentResource
    {
        return StudentResource::make($this->findScoped($student));
    }

    public function update(UpdateStudentRequest $request, int $student): StudentResource
    {
        $model = $this->findScoped($student);
        $model->update($request->validated());

        return StudentResource::make($model);
    }

    public function destroy(int $student): Response
    {
        $this->findScoped($student)->delete();

        return response()->noContent();
    }

    /**
     * Busca explícita (em vez de route-model-binding implícito): o
     * SubstituteBindings roda antes da middleware "tenant" na pipeline
     * (não está na lista de prioridade do Laravel), então o binding
     * implícito resolveria o registro sem o global scope de tenant já
     * aplicado — vazando dados entre tenants. Buscar aqui dentro do
     * controller garante que a "tenant" middleware já rodou.
     */
    private function findScoped(int $id): Student
    {
        return Student::query()->findOrFail($id);
    }
}
