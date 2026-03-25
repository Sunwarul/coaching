<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Expense;
use App\Models\ExpenseCategory;
use Illuminate\Http\Request;

class ExpenseController extends Controller
{
    public function index(Request $request)
    {
        $query = Expense::with('category', 'createdBy');
        
        if ($request->has('category_id')) {
            $query->where('expense_category_id', $request->category_id);
        }
        
        if ($request->has('start_date') && $request->has('end_date')) {
            $query->whereBetween('expense_date', [$request->start_date, $request->end_date]);
        }
        
        return response()->json($query->orderBy('expense_date', 'desc')->paginate(20));
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'expense_category_id' => 'nullable|exists:expense_categories,id',
            'amount' => 'required|numeric|min:0',
            'expense_date' => 'required|date',
            'payment_method' => 'nullable|in:cash,bkash,nagad,bank,other',
            'transaction_id' => 'nullable|string',
            'description' => 'nullable|string',
        ]);

        $validated['created_by'] = $request->user()->teacher_id ?? null;
        
        $expense = Expense::create($validated);

        return response()->json(['expense' => $expense->load('category', 'createdBy'), 'message' => 'Expense recorded successfully'], 201);
    }

    public function show(Expense $expense)
    {
        return response()->json($expense->load('category', 'createdBy'));
    }

    public function update(Request $request, Expense $expense)
    {
        $validated = $request->validate([
            'title' => 'sometimes|string|max:255',
            'expense_category_id' => 'nullable|exists:expense_categories,id',
            'amount' => 'sometimes|numeric|min:0',
            'expense_date' => 'sometimes|date',
            'payment_method' => 'nullable|in:cash,bkash,nagad,bank,other',
            'transaction_id' => 'nullable|string',
            'description' => 'nullable|string',
        ]);

        $expense->update($validated);

        return response()->json(['expense' => $expense->fresh()->load('category', 'createdBy'), 'message' => 'Expense updated successfully']);
    }

    public function destroy(Expense $expense)
    {
        $expense->delete();

        return response()->json(['message' => 'Expense deleted successfully']);
    }

    public function categories()
    {
        return response()->json(ExpenseCategory::where('is_active', true)->get());
    }

    public function storeCategory(Request $request)
    {
        $validated = $request->validate([
            'name' => 'required|string|max:255|unique:expense_categories,name',
            'description' => 'nullable|string',
        ]);

        $category = ExpenseCategory::create($validated);

        return response()->json(['category' => $category, 'message' => 'Category created successfully'], 201);
    }

    public function deleteCategory(ExpenseCategory $category)
    {
        $category->delete();

        return response()->json(['message' => 'Category deleted successfully']);
    }
}