<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class TrabajoController extends Controller
{
    public function index(): JsonResponse
    {
        return response()->json($this->trabajosPersistidos());
    }

    public function solicitudes(): JsonResponse
    {
        $solicitudes = DB::table('trabajos')
            ->orderBy('posicion')
            ->orderBy('created_at')
            ->get(['id', 'descripcion', 'estado'])
            ->map(static fn (object $trabajo): array => [
                'id' => $trabajo->id,
                'asunto' => $trabajo->descripcion,
                'estado' => $trabajo->estado,
            ]);

        return response()->json($solicitudes);
    }

    public function sync(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'trabajos' => ['present', 'array', 'max:500'],
            'trabajos.*' => [
                'required',
                'array:id,referencia,cliente,descripcion,material,total,pagado,estado,fecha,fechaLabel,historial,fotoReferencia,ubicacion,medidas,vidrio,perfil,manoObra,calculo',
            ],
            'trabajos.*.id' => ['required', 'string', 'max:80', 'distinct'],
            'trabajos.*.referencia' => ['nullable', 'string', 'max:40'],
            'trabajos.*.cliente' => ['required', 'string', 'max:255'],
            'trabajos.*.descripcion' => ['required', 'string', 'max:255'],
            'trabajos.*.material' => ['nullable', 'string', 'max:255'],
            'trabajos.*.total' => ['required', 'numeric', 'min:0'],
            'trabajos.*.pagado' => ['nullable', 'numeric', 'min:0'],
            'trabajos.*.estado' => ['required', 'string', 'max:32'],
            'trabajos.*.fecha' => ['nullable', 'date_format:Y-m-d'],
            'trabajos.*.fechaLabel' => ['nullable', 'string', 'max:80'],
            'trabajos.*.historial' => ['nullable', 'array'],
            'trabajos.*.fotoReferencia' => ['nullable', 'string', 'max:2000000'],
            'trabajos.*.ubicacion' => ['nullable', 'array'],
            'trabajos.*.medidas' => ['nullable', 'array'],
            'trabajos.*.vidrio' => ['nullable', 'string', 'max:255'],
            'trabajos.*.perfil' => ['nullable', 'string', 'max:255'],
            'trabajos.*.manoObra' => ['nullable', 'numeric', 'min:0'],
            'trabajos.*.calculo' => ['nullable', 'array'],
        ]);

        $columnasBase = [
            'id',
            'referencia',
            'cliente',
            'descripcion',
            'material',
            'total',
            'pagado',
            'estado',
            'fecha',
        ];
        $ahora = now();

        DB::transaction(function () use ($validated, $columnasBase, $ahora): void {
            $filas = [];

            foreach ($validated['trabajos'] as $posicion => $trabajo) {
                $existente = DB::table('trabajos')
                    ->where('id', $trabajo['id'])
                    ->lockForUpdate()
                    ->first(['pagado']);
                $estado = $trabajo['estado'];

                if ($existente) {
                    $pagadoCentavos = (int) round((float) $existente->pagado * 100);
                    $totalCentavos = (int) round((float) $trabajo['total'] * 100);

                    if ($pagadoCentavos >= $totalCentavos) {
                        $estado = 'cobrado';
                    } elseif ($pagadoCentavos > 0 && $estado === 'cotizado') {
                        $estado = 'aprobado';
                    }
                }

                $filas[] = [
                    'id' => $trabajo['id'],
                    'posicion' => $posicion,
                    'referencia' => $trabajo['referencia'] ?? null,
                    'cliente' => $trabajo['cliente'],
                    'descripcion' => $trabajo['descripcion'],
                    'material' => $trabajo['material'] ?? null,
                    'total' => $trabajo['total'],
                    'pagado' => $trabajo['pagado'] ?? 0,
                    'estado' => $estado,
                    'fecha' => $trabajo['fecha'] ?? null,
                    'detalles' => json_encode(
                        array_diff_key($trabajo, array_flip($columnasBase)),
                        JSON_THROW_ON_ERROR,
                    ),
                    'created_at' => $ahora,
                    'updated_at' => $ahora,
                ];
            }

            if ($filas !== []) {
                DB::table('trabajos')->upsert(
                    $filas,
                    ['id'],
                    [
                        'posicion',
                        'referencia',
                        'cliente',
                        'descripcion',
                        'material',
                        'total',
                        'estado',
                        'fecha',
                        'detalles',
                        'updated_at',
                    ],
                );
            }
        });

        return response()->json($this->trabajosPersistidos());
    }

    /**
     * @return list<array<string, mixed>>
     */
    private function trabajosPersistidos(): array
    {
        return DB::table('trabajos')
            ->orderBy('posicion')
            ->orderBy('created_at')
            ->get()
            ->map(static function (object $trabajo): array {
                $detalles = json_decode($trabajo->detalles, true, 512, JSON_THROW_ON_ERROR);

                return array_merge($detalles, [
                    'id' => $trabajo->id,
                    'referencia' => $trabajo->referencia,
                    'cliente' => $trabajo->cliente,
                    'descripcion' => $trabajo->descripcion,
                    'material' => $trabajo->material,
                    'total' => (float) $trabajo->total,
                    'pagado' => (float) $trabajo->pagado,
                    'estado' => $trabajo->estado,
                    'fecha' => $trabajo->fecha,
                ]);
            })
            ->all();
    }
}
