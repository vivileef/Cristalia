<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class PagosApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_records_a_payment_and_updates_the_work_balance(): void
    {
        $user = User::factory()->create();
        Sanctum::actingAs($user);
        $this->crearTrabajo();

        $response = $this->postJson('/api/trabajos/cot-001/pagos', [
            'monto' => 25.25,
            'metodo' => 'Efectivo',
        ]);

        $response->assertCreated()
            ->assertJsonPath('pago.monto', 25.25)
            ->assertJsonPath('pago.metodo', 'Efectivo')
            ->assertJsonPath('pago.referencia', 'PAG-000001')
            ->assertJsonPath('trabajo.pagado', 25.25)
            ->assertJsonPath('trabajo.estado', 'aprobado');

        $this->assertDatabaseHas('pagos', [
            'trabajo_id' => 'cot-001',
            'usuario_id' => $user->id,
            'monto' => 25.25,
            'metodo' => 'Efectivo',
            'referencia' => 'PAG-000001',
        ]);
        $this->assertDatabaseHas('trabajos', [
            'id' => 'cot-001',
            'pagado' => 25.25,
            'estado' => 'aprobado',
        ]);

        $this->getJson('/api/pagos')
            ->assertOk()
            ->assertJsonPath('0.cliente', 'Ana Pérez')
            ->assertJsonPath('0.monto', 25.25)
            ->assertJsonPath('0.registrado_por', $user->name);
    }

    public function test_it_rejects_a_payment_above_the_remaining_balance(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $this->crearTrabajo(total: 100, pagado: 80);

        $this->postJson('/api/trabajos/cot-001/pagos', [
            'monto' => 20.01,
            'metodo' => 'Transferencia bancaria',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['monto']);

        $this->assertDatabaseCount('pagos', 0);
        $this->assertDatabaseHas('trabajos', ['id' => 'cot-001', 'pagado' => 80]);
    }

    public function test_work_sync_cannot_overwrite_the_amount_recorded_in_payments(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $this->crearTrabajo();
        $this->postJson('/api/trabajos/cot-001/pagos', [
            'monto' => 25,
            'metodo' => 'Efectivo',
        ])->assertCreated();

        $this->putJson('/api/trabajos', [
            'trabajos' => [[
                'id' => 'cot-001',
                'referencia' => 'COT-001',
                'cliente' => 'Ana Pérez',
                'descripcion' => 'Ventana de aluminio',
                'total' => 100,
                'pagado' => 0,
                'estado' => 'cotizado',
            ]],
        ])->assertOk()
            ->assertJsonPath('0.pagado', 25)
            ->assertJsonPath('0.estado', 'aprobado');
    }

    public function test_it_rejects_invalid_payment_amounts_and_methods(): void
    {
        Sanctum::actingAs(User::factory()->create());
        $this->crearTrabajo();

        $this->postJson('/api/trabajos/cot-001/pagos', [
            'monto' => 10.123,
            'metodo' => 'Criptomoneda',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['monto', 'metodo']);

        $this->assertDatabaseCount('pagos', 0);
    }

    public function test_payment_routes_require_authentication(): void
    {
        $this->getJson('/api/pagos')->assertUnauthorized();
        $this->postJson('/api/trabajos/cot-001/pagos', [
            'monto' => 10,
            'metodo' => 'Efectivo',
        ])->assertUnauthorized();
    }

    private function crearTrabajo(float $total = 100, float $pagado = 0): void
    {
        $this->putJson('/api/trabajos', [
            'trabajos' => [[
                'id' => 'cot-001',
                'referencia' => 'COT-001',
                'cliente' => 'Ana Pérez',
                'descripcion' => 'Ventana de aluminio',
                'total' => $total,
                'pagado' => $pagado,
                'estado' => 'cotizado',
            ]],
        ])->assertOk();
    }
}
