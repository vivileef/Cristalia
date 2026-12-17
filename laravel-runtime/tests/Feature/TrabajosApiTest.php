<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class TrabajosApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_accepts_an_empty_work_list(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->putJson('/api/trabajos', ['trabajos' => []])
            ->assertOk()
            ->assertExactJson([]);

        $this->assertDatabaseCount('trabajos', 0);
    }

    public function test_it_persists_quotes_and_returns_them_for_the_work_list(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $trabajo = [
            'id' => 'cot-001',
            'referencia' => 'COT-001',
            'cliente' => 'Ana Pérez',
            'descripcion' => 'Ventana de aluminio',
            'material' => 'Vidrio claro',
            'total' => 125.5,
            'pagado' => 0,
            'estado' => 'cotizado',
            'fecha' => '2026-12-11',
            'fechaLabel' => '11 dic 2026',
            'historial' => [['titulo' => 'Cotización creada']],
            'medidas' => ['ancho' => 1.2, 'alto' => 1.5],
            'fotoReferencia' => 'data:image/jpeg;base64,' . str_repeat('A', 5000),
        ];

        $this->putJson('/api/trabajos', ['trabajos' => [$trabajo]])
            ->assertOk()
            ->assertJsonPath('0.id', 'cot-001')
            ->assertJsonPath('0.cliente', 'Ana Pérez')
            ->assertJsonPath('0.medidas.ancho', 1.2)
            ->assertJsonPath('0.fotoReferencia', $trabajo['fotoReferencia']);

        $this->assertDatabaseHas('trabajos', [
            'id' => 'cot-001',
            'cliente' => 'Ana Pérez',
            'estado' => 'cotizado',
        ]);

        $this->postJson('/api/trabajos/cot-001/pagos', [
            'monto' => 25.5,
            'metodo' => 'Efectivo',
        ])->assertCreated()
            ->assertJsonPath('trabajo.estado', 'aprobado')
            ->assertJsonPath('trabajo.pagado', 25.5);

        $this->getJson('/api/trabajos')
            ->assertOk()
            ->assertJsonPath('0.estado', 'aprobado')
            ->assertJsonPath('0.pagado', 25.5);

        $this->getJson('/api/solicitudes')
            ->assertOk()
            ->assertJsonPath('0.asunto', 'Ventana de aluminio')
            ->assertJsonPath('0.estado', 'aprobado');
    }

    public function test_it_rejects_quotes_without_required_customer_data(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->putJson('/api/trabajos', [
            'trabajos' => [[
                'id' => 'cot-001',
                'descripcion' => 'Ventana de aluminio',
                'total' => 125.5,
                'estado' => 'cotizado',
            ]],
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['trabajos.0.cliente']);

        $this->assertDatabaseCount('trabajos', 0);
    }
}
