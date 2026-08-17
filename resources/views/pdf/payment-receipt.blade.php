<!DOCTYPE html>
<html>
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'DejaVu Sans', sans-serif; font-size: 12px; }
  .container { width: 148mm; margin: 0 auto; border: 2px solid #1a56db; border-radius: 6px; padding: 20px; }
  .header { text-align: center; border-bottom: 2px solid #1a56db; padding-bottom: 14px; margin-bottom: 16px; }
  .header h1 { font-size: 18px; color: #1e40af; }
  .header p { font-size: 10px; color: #6b7280; }
  .receipt-title { text-align: center; background: #eff6ff; padding: 6px; font-weight: bold; font-size: 14px; color: #1a56db; border-radius: 4px; margin-bottom: 12px; }
  .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 14px; }
  .info-item { padding: 6px 8px; background: #f9fafb; border-radius: 4px; border-left: 3px solid #1a56db; }
  .info-item .label { font-size: 9px; color: #6b7280; text-transform: uppercase; }
  .info-item .value { font-weight: bold; font-size: 13px; color: #1f2937; }
  .amount-box { text-align: center; padding: 16px; background: linear-gradient(135deg, #dcfce7, #bbf7d0); border-radius: 8px; margin: 16px 0; }
  .amount-box .amount { font-size: 28px; font-weight: bold; color: #15803d; }
  .amount-box .label { font-size: 10px; color: #166534; }
  .divider { height: 1px; background: #e5e7eb; margin: 14px 0; }
  .footer { text-align: center; font-size: 9px; color: #9ca3af; margin-top: 12px; }
  .footer p { margin-top: 2px; }
</style>
</head>
<body>
<div class="container">
  <div class="header">
    <h1>{{ $setting['institute_name'] ?? 'Coaching Center' }}</h1>
    <p>{{ $setting['institute_address'] ?? '' }} | {{ $setting['institute_phone'] ?? '' }}</p>
    <p>{{ $setting['institute_email'] ?? '' }}</p>
  </div>
  <div class="receipt-title">PAYMENT RECEIPT</div>
  <div class="info-grid">
    <div class="info-item">
      <div class="label">Receipt No.</div>
      <div class="value">#{{ $payment->id }}</div>
    </div>
    <div class="info-item">
      <div class="label">Date</div>
      <div class="value">{{ \Carbon\Carbon::parse($payment->payment_date)->format('d M Y') }}</div>
    </div>
    <div class="info-item">
      <div class="label">Student Name</div>
      <div class="value">{{ $payment->student?->name ?? 'N/A' }}</div>
    </div>
    <div class="info-item">
      <div class="label">Student ID</div>
      <div class="value">{{ $payment->student?->student_id ?? 'N/A' }}</div>
    </div>
    <div class="info-item">
      <div class="label">Course / Batch</div>
      <div class="value">{{ $payment->enrollment?->batch?->course?->name ?? 'N/A' }} {{ $payment->enrollment?->batch ? '(' . $payment->enrollment->batch->name . ')' : '' }}</div>
    </div>
    <div class="info-item">
      <div class="label">Payment Month</div>
      <div class="value">{{ $payment->payment_month ?? 'N/A' }} {{ $payment->payment_year ?? '' }}</div>
    </div>
  </div>
  <div class="amount-box">
    <div class="label">Amount Paid</div>
    <div class="amount">Tk. {{ number_format($payment->paid_amount, 2) }}</div>
  </div>
  <div class="info-grid">
    <div class="info-item">
      <div class="label">Payment Method</div>
      <div class="value">{{ ucfirst($payment->payment_method ?? 'Cash') }}</div>
    </div>
    <div class="info-item">
      <div class="label">Transaction ID</div>
      <div class="value">{{ $payment->transaction_id ?? 'N/A' }}</div>
    </div>
    @if($payment->discount > 0)
    <div class="info-item">
      <div class="label">Discount</div>
      <div class="value">Tk. {{ number_format($payment->discount, 2) }}</div>
    </div>
    @endif
    @if($payment->due_amount > 0)
    <div class="info-item">
      <div class="label">Due</div>
      <div class="value">Tk. {{ number_format($payment->due_amount, 2) }}</div>
    </div>
    @endif
  </div>
  @if($payment->notes)
  <div class="info-item">
    <div class="label">Notes</div>
    <div class="value">{{ $payment->notes }}</div>
  </div>
  @endif
  <div class="divider"></div>
  <div class="footer">
    <p>This is a computer-generated receipt. No signature required.</p>
    <p>Generated on {{ now()->format('d M Y H:i') }} | {{ $setting['institute_name'] ?? '' }}</p>
  </div>
</div>
</body>
</html>