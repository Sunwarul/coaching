<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Payment;
use Illuminate\Http\Request;

class PaymentController extends Controller
{
    public function index(Request $request)
    {
        $query = Payment::with('student', 'receivedBy');
        
        if ($request->has('student_id')) {
            $query->where('student_id', $request->student_id);
        }
        
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }
        
        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('payment_date', [$request->start_date, $request->end_date]);
        }
        
        return response()->json($query->orderBy('payment_date', 'desc')->paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'student_id' => 'required|exists:students,id',
            'enrollment_id' => 'nullable|exists:enrollments,id',
            'payment_month' => 'nullable|string',
            'payment_year' => 'nullable|integer',
            'amount' => 'required|numeric|min:0',
            'discount' => 'nullable|numeric|min:0',
            'payment_method' => 'nullable|in:cash,bkash,nagad,rocket,bank,card,other',
            'transaction_id' => 'nullable|string',
            'payment_date' => 'required|date',
            'notes' => 'nullable|string',
        ]);

        $validated['paid_amount'] = $validated['amount'] - ($validated['discount'] ?? 0);
        $validated['status'] = 'completed';
        $validated['received_by'] = $request->user()->teacher_id ?? null;
        
        $payment = Payment::create($validated);

        return response()->json(['payment' => $payment->load('student', 'receivedBy'), 'message' => 'Payment recorded successfully'], 201);
    }

    public function show(Payment $payment)
    {
        return response()->json($payment->load('student', 'receivedBy', 'enrollment'));
    }

    public function update(Request $request, Payment $payment)
    {
        $validated = $request->validate([
            'amount' => 'sometimes|numeric|min:0',
            'discount' => 'nullable|numeric|min:0',
            'payment_method' => 'nullable|in:cash,bkash,nagad,rocket,bank,card,other',
            'transaction_id' => 'nullable|string',
            'payment_date' => 'sometimes|date',
            'status' => 'sometimes|in:pending,completed,failed,refunded',
            'notes' => 'nullable|string',
        ]);

        if (isset($validated['amount']) || isset($validated['discount'])) {
            $validated['paid_amount'] = ($validated['amount'] ?? $payment->amount) - ($validated['discount'] ?? $payment->discount);
        }

        $payment->update($validated);

        return response()->json(['payment' => $payment->fresh()->load('student', 'receivedBy'), 'message' => 'Payment updated successfully']);
    }

    public function destroy(Payment $payment)
    {
        $payment->delete();

        return response()->json(['message' => 'Payment deleted successfully']);
    }

    public function byStudent($studentId)
    {
        return response()->json(Payment::where('student_id', $studentId)->with('receivedBy')->orderBy('payment_date', 'desc')->get());
    }

    public function duePayments()
    {
        $enrollments = \App\Models\Enrollment::with('student', 'batch.course')
            ->where('status', 'active')
            ->get()
            ->map(function ($enrollment) {
                $totalPaid = $enrollment->payments()->where('status', 'completed')->sum('paid_amount');
                $months = now()->diffInMonths($enrollment->enrollment_date) + 1;
                $expected = $enrollment->monthly_fee * $months;
                $due = max(0, $expected - $totalPaid);
                
                return [
                    'enrollment' => $enrollment,
                    'total_paid' => $totalPaid,
                    'expected' => $expected,
                    'due_amount' => $due,
                ];
            })
            ->filter(fn($item) => $item['due_amount'] > 0);

        return response()->json($enrollments);
    }
}