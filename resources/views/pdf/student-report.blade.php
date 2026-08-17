<!DOCTYPE html>
<html>
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'DejaVu Sans', sans-serif; font-size: 11px; }
  .container { padding: 24px; }
  .header { text-align: center; border-bottom: 2px solid #1a56db; padding-bottom: 12px; margin-bottom: 16px; }
  .header h1 { font-size: 20px; color: #1e40af; }
  .header p { font-size: 10px; color: #6b7280; }
  .profile { display: flex; gap: 14px; margin-bottom: 16px; padding: 14px; background: #eff6ff; border-radius: 8px; border-left: 4px solid #1a56db; }
  .photo-box { width: 80px; height: 90px; border: 2px solid #1a56db; background: #f3f4f6; display: flex; align-items: center; justify-content: center; color: #9ca3af; font-size: 8px; flex-shrink: 0; }
  .profile-table { flex: 1; }
  .profile-row { display: flex; padding: 2px 0; }
  .profile-label { width: 110px; font-weight: bold; font-size: 10px; color: #6b7280; }
  .profile-value { font-size: 10px; }
  .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }
  .stat-card { padding: 12px; border-radius: 8px; text-align: center; }
  .stat-card.blue { background: #dbeafe; }
  .stat-card.green { background: #dcfce7; }
  .stat-card.red { background: #fee2e2; }
  .stat-card.yellow { background: #fef3c7; }
  .stat-number { font-size: 24px; font-weight: bold; }
  .stat-label { font-size: 9px; text-transform: uppercase; margin-top: 4px; }
  .blue .stat-number { color: #1e40af; }
  .green .stat-number { color: #15803d; }
  .red .stat-number { color: #991b1b; }
  .yellow .stat-number { color: #92400e; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; }
  th { background: #1a56db; color: white; padding: 7px 8px; font-size: 10px; text-align: left; }
  td { padding: 5px 8px; border-bottom: 1px solid #e5e7eb; font-size: 10px; }
  tr:nth-child(even) { background: #f9fafb; }
  .section-title { font-size: 13px; font-weight: bold; color: #1e40af; border-bottom: 1px solid #e5e7eb; padding-bottom: 4px; margin-bottom: 8px; margin-top: 18px; }
  .footer { margin-top: 24px; text-align: center; font-size: 9px; color: #9ca3af; }
</style>
</head>
<body>
<div class="container">
  <div class="header">
    <h1>{{ $setting['institute_name'] ?? 'Coaching Center' }}</h1>
    <p>{{ $setting['institute_address'] ?? '' }} | {{ $setting['institute_phone'] ?? '' }}</p>
    <p style="font-weight:bold; color:#1a56db; margin-top:4px;">STUDENT ACADEMIC REPORT</p>
  </div>
  <div class="profile">
    <div class="photo-box">
      @if($student->photo)
        <img src="{{ public_path('storage/'.$student->photo) }}" style="max-width:100%; max-height:90px; object-fit:cover;">
      @else
        PHOTO
      @endif
    </div>
    <div class="profile-table">
      <div class="profile-row"><span class="profile-label">Name</span><span class="profile-value">{{ $student->name }}</span></div>
      <div class="profile-row"><span class="profile-label">Student ID</span><span class="profile-value">{{ $student->student_id }}</span></div>
      <div class="profile-row"><span class="profile-label">Phone</span><span class="profile-value">{{ $student->phone }}</span></div>
      <div class="profile-row"><span class="profile-label">Gender / Blood</span><span class="profile-value">{{ ucfirst($student->gender ?? 'N/A') }} / {{ $student->blood_group ?? 'N/A' }}</span></div>
      <div class="profile-row"><span class="profile-label">Institution</span><span class="profile-value">{{ $student->institution ?? 'N/A' }}</span></div>
      <div class="profile-row"><span class="profile-label">Status</span><span class="profile-value">{{ ucfirst($student->status) }}</span></div>
    </div>
  </div>
  <div class="stats-grid">
    <div class="stat-card blue"><div class="stat-number">{{ number_format($totalPaid, 0) }}</div><div class="stat-label" style="color:#1e40af">Total Paid (Tk)</div></div>
    <div class="stat-card red"><div class="stat-number">{{ number_format($totalDue, 0) }}</div><div class="stat-label" style="color:#991b1b">Total Due (Tk)</div></div>
    <div class="stat-card green"><div class="stat-number">{{ $attendancePct }}%</div><div class="stat-label" style="color:#15803d">Attendance</div></div>
    <div class="stat-card yellow"><div class="stat-number">{{ $present }}/{{ $absent }}</div><div class="stat-label" style="color:#92400e">Present/Absent</div></div>
  </div>

  <div class="section-title">Enrollments</div>
  <table>
    <thead><tr><th>#</th><th>Course</th><th>Batch</th><th>Monthly Fee</th><th>Status</th></tr></thead>
    <tbody>
      @foreach($student->enrollments as $i => $e)
        <tr><td>{{ $i+1 }}</td><td>{{ $e->batch?->course?->name ?? 'N/A' }}</td><td>{{ $e->batch?->name ?? 'N/A' }}</td><td>Tk. {{ number_format($e->monthly_fee ?? 0) }}</td><td>{{ ucfirst($e->status ?? 'N/A') }}</td></tr>
      @endforeach
    </tbody>
  </table>

  <div class="section-title">Recent Payments</div>
  <table>
    <thead><tr><th>Date</th><th>Amount</th><th>Method</th><th>Month</th><th>Status</th></tr></thead>
    <tbody>
      @foreach($student->payments->take(10) as $p)
        <tr><td>{{ \Carbon\Carbon::parse($p->payment_date)->format('d M Y') }}</td><td>Tk. {{ number_format($p->paid_amount, 2) }}</td><td>{{ ucfirst($p->payment_method ?? 'cash') }}</td><td>{{ $p->payment_month ?? 'N/A' }} {{ $p->payment_year ?? '' }}</td><td>{{ ucfirst($p->status ?? 'completed') }}</td></tr>
      @endforeach
    </tbody>
  </table>

  <div class="footer">
    <p>Generated on {{ now()->format('d M Y H:i') }} | Session: {{ $setting['current_session'] ?? '' }} | {{ $setting['institute_name'] ?? '' }}</p>
  </div>
</div>
</body>
</html>