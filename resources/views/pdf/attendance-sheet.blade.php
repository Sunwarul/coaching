<!DOCTYPE html>
<html>
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'DejaVu Sans', sans-serif; font-size: 11px; }
  .container { padding: 20px; }
  .header { text-align: center; border-bottom: 2px solid #1a56db; padding-bottom: 12px; margin-bottom: 16px; }
  .header h1 { font-size: 18px; color: #1e40af; }
  .header p { font-size: 10px; color: #6b7280; }
  .info { display: flex; justify-content: space-between; padding: 10px; background: #eff6ff; border-radius: 6px; margin-bottom: 14px; }
  .info-item .label { font-size: 9px; color: #6b7280; text-transform: uppercase; }
  .info-item .value { font-weight: bold; font-size: 12px; }
  table { width: 100%; border-collapse: collapse; }
  th { background: #1a56db; color: white; padding: 7px 8px; font-size: 10px; text-align: left; }
  td { padding: 6px 8px; border: 1px solid #e5e7eb; }
  tr:nth-child(even) { background: #f9fafb; }
  .present { background: #dcfce7 !important; color: #15803d; text-align: center; font-weight: bold; }
  .absent { background: #fee2e2 !important; color: #991b1b; text-align: center; font-weight: bold; }
  .late { background: #fef3c7 !important; color: #92400e; text-align: center; font-weight: bold; }
  .footer { margin-top: 16px; text-align: center; font-size: 9px; color: #9ca3af; }
  .signature { display: flex; justify-content: space-between; margin-top: 30px; padding: 0 20px; }
  .sig-box { text-align: center; border-top: 1px solid #d1d5db; padding-top: 4px; width: 150px; font-size: 10px; color: #6b7280; }
</style>
</head>
<body>
<div class="container">
  <div class="header">
    <h1>{{ $setting['institute_name'] ?? 'Coaching Center' }}</h1>
    <p>{{ $setting['institute_address'] ?? '' }}</p>
    <p style="font-weight:bold; color:#1a56db; margin-top:4px;">ATTENDANCE SHEET</p>
  </div>
  <div class="info">
    <div class="info-item"><div class="label">Batch</div><div class="value">{{ $batch->name }} ({{ $batch->batch_code ?? '' }})</div></div>
    <div class="info-item"><div class="label">Course</div><div class="value">{{ $batch->course?->name ?? 'N/A' }}</div></div>
    <div class="info-item"><div class="label">Date</div><div class="value">{{ \Carbon\Carbon::parse($date)->format('d M Y') }}</div></div>
    <div class="info-item"><div class="label">Total Students</div><div class="value">{{ $batch->students->count() }}</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:40px">#</th>
        <th>Student ID</th>
        <th>Student Name</th>
        <th>Phone</th>
        <th style="text-align:center">Status</th>
        <th style="width:120px">Signature</th>
      </tr>
    </thead>
    <tbody>
      @foreach($batch->students as $i => $student)
        @php
          $att = $attendances->get($student->id);
          $status = $att?->status ?? 'absent';
          $class = match($status) {
            'present' => 'present',
            'late' => 'late',
            default => 'absent'
          };
          $label = $status === 'present' ? 'P' : ($status === 'late' ? 'L' : 'A');
        @endphp
        <tr>
          <td>{{ $i + 1 }}</td>
          <td>{{ $student->student_id }}</td>
          <td>{{ $student->name }}</td>
          <td>{{ $student->phone }}</td>
          <td class="{{ $class }}" style="text-align:center; font-weight:bold; font-size:16px;">{{ $label }}</td>
          <td></td>
        </tr>
      @endforeach
    </tbody>
  </table>
  <div class="signature">
    <div class="sig-box">Teacher Signature</div>
    <div class="sig-box">Principal / Director</div>
  </div>
  <div class="footer">
    <p>Generated on {{ now()->format('d M Y H:i') }} | {{ $setting['institute_name'] ?? '' }}</p>
  </div>
</div>
</body>
</html>