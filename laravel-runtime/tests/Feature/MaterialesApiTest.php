<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MaterialesApiTest extends TestCase
{
    use RefreshDatabase;

    public function test_it_lists_default_materials_and_persists_new_materials(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/materiales')
            ->assertOk()
            ->assertJsonCount(2)
            ->assertJsonPath('0.descripcion', 'Templado 8 mm')
            ->assertJsonPath('0.precio_m2', 28);

        $this->postJson('/api/materiales', [
            'descripcion' => 'Vidrio laminado',
            'precio_m2' => 42.5,
        ])->assertCreated()
            ->assertJsonPath('descripcion', 'Vidrio laminado')
            ->assertJsonPath('precio_m2', 42.5);

        $this->assertDatabaseHas('materiales', [
            'descripcion' => 'Vidrio laminado',
            'precio_m2' => 42.5,
        ]);

        $this->getJson('/api/materiales')
            ->assertOk()
            ->assertJsonCount(3)
            ->assertJsonPath('2.descripcion', 'Vidrio laminado');
    }

    public function test_it_rejects_materials_with_invalid_prices_or_duplicate_descriptions(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/materiales', [
            'descripcion' => 'Vidrio laminado',
            'precio_m2' => 0,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['precio_m2']);

        $this->postJson('/api/materiales', [
            'descripcion' => 'Templado 8 mm',
            'precio_m2' => 35,
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['descripcion']);
    }

    public function test_it_updates_a_material_without_rejecting_its_own_description(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $material = $this->postJson('/api/materiales', [
            'descripcion' => 'Vidrio laminado',
            'precio_m2' => 42.5,
        ])->assertCreated()->json();

        $this->putJson("/api/materiales/{$material['id']}", [
            'descripcion' => 'Vidrio laminado',
            'precio_m2' => 44,
        ])->assertOk()
            ->assertJsonPath('id', $material['id'])
            ->assertJsonPath('descripcion', 'Vidrio laminado')
            ->assertJsonPath('precio_m2', 44);

        $this->putJson("/api/materiales/{$material['id']}", [
            'descripcion' => 'Vidrio laminado premium',
            'precio_m2' => 48.75,
        ])->assertOk()
            ->assertJsonPath('descripcion', 'Vidrio laminado premium')
            ->assertJsonPath('precio_m2', 48.75);

        $this->assertDatabaseHas('materiales', [
            'id' => $material['id'],
            'descripcion' => 'Vidrio laminado premium',
            'precio_m2' => 48.75,
        ]);
    }

    public function test_it_deletes_a_material_and_rejects_missing_materials(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $material = $this->postJson('/api/materiales', [
            'descripcion' => 'Vidrio laminado',
            'precio_m2' => 42.5,
        ])->assertCreated()->json();

        $this->deleteJson("/api/materiales/{$material['id']}")
            ->assertOk()
            ->assertJsonPath('message', 'Material eliminado.');

        $this->assertDatabaseMissing('materiales', ['id' => $material['id']]);

        $this->deleteJson('/api/materiales/999')
            ->assertNotFound();
    }
}
