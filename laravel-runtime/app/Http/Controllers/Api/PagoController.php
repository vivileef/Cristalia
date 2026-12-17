<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PagoController extends Controller
{
    private const METODOS = [
        'Efectivo',
        'Transferencia bancaria',
        'Depósito bancario',
        'Tarjeta de crédito/débito',
        'Cheque',
        'Otro',
    ];

    public function index(): JsonResponse
    {
        $pagos = DB::table('pagos')
            ->join('trabajos', 'trabajos.id', '=', 'pagos.trabajo_id')
            ->leftJoin('users', 'users.id', '=', 'pagos.usuario_id')
            ->orderByDesc('pagos.id')
            ->get([
                'pagos.id',
                'pagos.trabajo_id',
                'pagos.referencia',
                'pagos.monto',
                'pagos.metodo',
                'pagos.created_at',
                'trabajos.referencia as trabajo_referencia',
                'trabajos.cliente',
                'trabajos.descripcion',
                'users.name as registrado_por',
            ])
            ->map(static fn (object $pago): array => [
                'id' => (int) $pago->id,
                'trabajo_id' => $pago->trabajo_id,
                'referencia' => $pago->referencia,
                'monto' => (float) $pago->monto,
                'metodo' => $pago->metodo,
                'fecha' => $pago->created_at,
                'trabajo_referencia' => $pago->trabajo_referencia,
                'cliente' => $pago->cliente,
                'descripcion' => $pago->descripcion,
                'registrado_por' => $pago->registrado_por,
            ])
            ->all();

        return response()->json($pagos);
    }

    public function store(Request $request, string $trabajo): JsonResponse
    {
        $validated = $request->validate([
            'monto' => ['required', 'numeric', 'decimal:0,2', 'min:0.01'],
            'metodo' => ['required', 'string', 'in:'.implode(',', self::METODOS)],
        ], [
            'monto.required' => 'Ingresa el monto del pago.',
            'monto.decimal' => 'El monto debe tener como máximo dos decimales.',
            'monto.min' => 'El pago debe ser mayor que cero.',
            'metodo.required' => 'Selecciona la forma de pago.',
            'metodo.in' => 'Selecciona una forma de pago válida.',
        ]);

        $resultado = DB::transaction(function () use ($request, $trabajo, $validated): array {
            $trabajoActual = DB::table('trabajos')
                ->where('id', $trabajo)
                ->lockForUpdate()
                ->first();

            if (! $trabajoActual) {
                abort(404, 'No se encontró el trabajo.');
            }

            $montoCentavos = (int) round((float) $validated['monto'] * 100);
            $totalCentavos = (int) round((float) $trabajoActual->total * 100);
            $pagadoCentavos = (int) round((float) $trabajoActual->pagado * 100);
            $saldoCentavos = max(0, $totalCentavos - $pagadoCentavos);
            $monto = number_format($montoCentavos / 100, 2, '.', '');

            if ($montoCentavos > $saldoCentavos) {
                throw ValidationException::withMessages([
                    'monto' => ['El pago no puede superar el saldo pendiente del trabajo.'],
                ]);
            }

            $ahora = now();
            $pagoId = DB::table('pagos')->insertGetId([
                'trabajo_id' => $trabajoActual->id,
                'usuario_id' => $request->user()->id,
                'referencia' => 'TMP-'.Str::uuid(),
                'monto' => $monto,
                'metodo' => $validated['metodo'],
                'created_at' => $ahora,
                'updated_at' => $ahora,
            ]);
            $referenciaPago = 'PAG-'.str_pad((string) $pagoId, 6, '0', STR_PAD_LEFT);
            $pagadoNuevoCentavos = $pagadoCentavos + $montoCentavos;
            $estadoNuevo = $trabajoActual->estado;

            if ($pagadoNuevoCentavos >= $totalCentavos) {
                $estadoNuevo = 'cobrado';
            } elseif ($estadoNuevo === 'cotizado') {
                $estadoNuevo = 'aprobado';
            }

            DB::table('pagos')
                ->where('id', $pagoId)
                ->update(['referencia' => $referenciaPago]);

            DB::table('trabajos')
                ->where('id', $trabajoActual->id)
                ->update([
                    'pagado' => number_format($pagadoNuevoCentavos / 100, 2, '.', ''),
                    'estado' => $estadoNuevo,
                    'updated_at' => $ahora,
                ]);

            return [
                'pago' => DB::table('pagos')->where('id', $pagoId)->first(),
                'trabajo' => [
                    'id' => $trabajoActual->id,
                    'pagado' => (float) number_format($pagadoNuevoCentavos / 100, 2, '.', ''),
                    'estado' => $estadoNuevo,
                ],
            ];
        });

        return response()->json([
            'pago' => [
                'id' => (int) $resultado['pago']->id,
                'trabajo_id' => $resultado['pago']->trabajo_id,
                'referencia' => $resultado['pago']->referencia,
                'monto' => (float) $resultado['pago']->monto,
                'metodo' => $resultado['pago']->metodo,
                'fecha' => $resultado['pago']->created_at,
            ],
            'trabajo' => $resultado['trabajo'],
        ], 201);
    }
}
