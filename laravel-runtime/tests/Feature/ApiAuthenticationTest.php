<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class ApiAuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_registration_persists_a_user_with_a_hashed_password_and_returns_a_token(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Ana Pérez',
            'email' => 'ANA@example.com',
            'password' => 'ContraseñaSegura123',
            'password_confirmation' => 'ContraseñaSegura123',
        ]);

        $response->assertCreated()
            ->assertJsonPath('user.name', 'Ana Pérez')
            ->assertJsonPath('user.email', 'ana@example.com')
            ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email']]);

        $user = User::query()->where('email', 'ana@example.com')->firstOrFail();
        $this->assertTrue(Hash::check('ContraseñaSegura123', $user->password));
        $this->assertDatabaseCount('personal_access_tokens', 1);

        $this->withToken($response->json('token'))
            ->getJson('/api/user')
            ->assertOk()
            ->assertJsonPath('email', 'ana@example.com');
    }

    public function test_login_authenticates_the_registered_account_and_logout_revokes_its_token(): void
    {
        User::factory()->create([
            'email' => 'ana@example.com',
            'password' => 'ContraseñaSegura123',
        ]);

        $response = $this->postJson('/api/login', [
            'email' => 'ANA@example.com',
            'password' => 'ContraseñaSegura123',
        ])->assertOk()
            ->assertJsonPath('user.email', 'ana@example.com');

        $token = $response->json('token');

        $this->withToken($token)
            ->getJson('/api/trabajos')
            ->assertOk();

        $this->withToken($token)
            ->postJson('/api/logout')
            ->assertOk();

        $this->assertDatabaseCount('personal_access_tokens', 0);
        auth()->forgetGuards();

        $this->withToken($token)
            ->getJson('/api/trabajos')
            ->assertUnauthorized();
    }

    public function test_invalid_credentials_and_duplicate_email_are_rejected(): void
    {
        User::factory()->create([
            'email' => 'ana@example.com',
            'password' => 'ContraseñaSegura123',
        ]);

        $this->postJson('/api/login', [
            'email' => 'ana@example.com',
            'password' => 'incorrecta',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);

        $this->postJson('/api/register', [
            'name' => 'Otra persona',
            'email' => 'ANA@example.com',
            'password' => 'ContraseñaSegura123',
            'password_confirmation' => 'ContraseñaSegura123',
        ])->assertUnprocessable()
            ->assertJsonValidationErrors(['email']);

        $this->assertDatabaseCount('users', 1);
    }

    public function test_authenticated_routes_reject_requests_without_a_valid_token(): void
    {
        $this->getJson('/api/trabajos')->assertUnauthorized();
        $this->putJson('/api/trabajos', ['trabajos' => []])->assertUnauthorized();
        $this->getJson('/api/solicitudes')->assertUnauthorized();
    }
}
