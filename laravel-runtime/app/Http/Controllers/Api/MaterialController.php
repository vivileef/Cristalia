<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class MaterialController extends Controller
{
    public function index(): JsonResponse
    {
        $materiales = DB::table('materiales')
            ->orderBy('id')
            ->get(['id', 'descripcion', 'precio_m2'])
            ->map(static fn (object $material): array => [
                'id' => (int) $material->id,
                'descripcion' => $material->descripcion,
                'precio_m2' => (float) $material->precio_m2,
            ])
            ->all();

        return response()->json($materiales);
    }

    public function store(Request $request): JsonResponse
    {
        $request->merge([
            'descripcion' => trim((string) $request->input('descripcion')),
        ]);
        $validated = $request->validate([
            'descripcion' => ['required', 'string', 'max:120', 'unique:materiales,descripcion'],
            'precio_m2' => ['required', 'numeric', 'min:0.01', 'max:1000000'],
        ]);
        $ahora = now();
        $id = DB::table('materiales')->insertGetId([
            'descripcion' => $validated['descripcion'],
            'precio_m2' => $validated['precio_m2'],
            'created_at' => $ahora,
            'updated_at' => $ahora,
        ]);

        return response()->json([
            'id' => (int) $id,
            'descripcion' => $validated['descripcion'],
            'precio_m2' => (float) $validated['precio_m2'],
        ], 201);
    }

    public function update(Request $request, string $material): JsonResponse
    {
        $registro = DB::table('materiales')->where('id', $material)->first();
        abort_if(! $registro, 404, 'No se encontró el material.');

        $request->merge([
            'descripcion' => trim((string) $request->input('descripcion')),
        ]);
        $validated = $request->validate([
            'descripcion' => [
                'required',
                'string',
                'max:120',
                Rule::unique('materiales', 'descripcion')->ignore($registro->id),
            ],
            'precio_m2' => ['required', 'numeric', 'min:0.01', 'max:1000000'],
        ]);

        DB::table('materiales')
            ->where('id', $registro->id)
            ->update([
                'descripcion' => $validated['descripcion'],
                'precio_m2' => $validated['precio_m2'],
                'updated_at' => now(),
            ]);

        return response()->json([
            'id' => (int) $registro->id,
            'descripcion' => $validated['descripcion'],
            'precio_m2' => (float) $validated['precio_m2'],
        ]);
    }

    public function destroy(string $material): JsonResponse
    {
        $eliminados = DB::table('materiales')->where('id', $material)->delete();
        abort_if($eliminados === 0, 404, 'No se encontró el material.');

        return response()->json(['message' => 'Material eliminado.']);
    }
}
