<!DOCTYPE html>
<html>
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'DejaVu Sans', sans-serif; }
  .page { display: flex; flex-wrap: wrap; gap: 8px; padding: 8px; }
  .card {
    width: 215.9mm; height: 339.1mm;
    border: 2px solid #1a56db;
    border-radius: 8px;
    padding: 20px;
    display: flex; flex-direction: column;
    background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
    page-break-inside: avoid;
  }
  .header { text-align: center; border-bottom: 2px solid #1a56db; padding-bottom: 10px; margin-bottom: 10px; }
  .header h1 { font-size: 18px; color: #1e40af; }
  .header p { font-size: 8px; color: #6b7280; }
  .body { display: flex; gap: 12px; }
  .photo-box { width: 88px; height: 105px; border: 2px solid #1a56db; background: #f3f4f6; display: flex; align-items: center; justify-content: center; font-size: 8px; color: #9ca3af; flex-shrink: 0; }
  .info-table { flex: 1; }
  .info-row { display: flex; padding: 2px 0; border-bottom: 1px dotted #e5e7eb; }
  .info-label { font-weight: bold; color: #374151; width: 80px; font-size: 9px; }
  .info-value { color: #1f2937; font-size: 9px; }
  .barcode { text-align: center; padding: 10px 0; }
  .barcode-text { font-size: 26px; color: #1a56db; letter-spacing: 2px; }
  .footer { text-align: center; font-size: 7px; color: #9ca3af; padding-top: 6px; }
  .batch-info { text-align: center; background: #1a56db; color: white; padding: 4px; border-radius: 4px; font-size: 10px; margin-top: 6px; }
</style>
</head>
<body>
@foreach($batch->students as $student)
<div class="card">
  <div class="header">
    <h1>{{ $setting['institute_name'] ?? 'Coaching Center' }}</h1>
    <p>{{ $setting['institute_address'] ?? '' }}</p>
    <p style="font-weight:bold; font-size:10px; color:#1a56db;">STUDENT ID CARD</p>
  </div>
  <div class="body">
    <div>
      <div class="photo-box">
        @if($student->photo)
          <img src="{{ public_path('storage/'.$student->photo) }}" style="max-width:100%; max-height:105px; object-fit:cover;">
        @else
          PHOTO
        @endif
      </div>
    </div>
    <div class="info-table">
      <div class="info-row"><span class="info-label">Name</span><span class="info-value">{{ $student->name }}</span></div>
      <div class="info-row"><span class="info-label">ID</span><span class="info-value">{{ $student->student_id }}</span></div>
      <div class="info-row"><span class="info-label">Phone</span><span class="info-value">{{ $student->phone }}</span></div>
      <div class="info-row"><span class="info-label">Blood</span><span class="info-value">{{ $student->blood_group ?? 'N/A' }}</span></div>
      <div class="info-row"><span class="info-label">Guardian</span><span class="info-value">{{ $student->guardian_name ?? 'N/A' }}</span></div>
      <div class="info-row"><span class="info-label">Guardian Ph.</span><span class="info-value">{{ $student->guardian_phone ?? 'N/A' }}</span></div>
      <div class="info-row"><span class="info-label">Institution</span><span class="info-value">{{ $student->institution ?? 'N/A' }}</span></div>
    </div>
  </div>
  <div class="batch-info">{{ $batch->course?->name ?? '' }} | {{ $batch->name }}</div>
  <div class="barcode">
    <div class="barcode-text">{{ $student->student_id }}</div>
  </div>
  <div class="footer">Valid for {{ $setting['current_session'] ?? date('Y') }}. Return if found.</div>
</div>
@endforeach
</body>
</html>