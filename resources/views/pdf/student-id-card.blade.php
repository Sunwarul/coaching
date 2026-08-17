<!DOCTYPE html>
<html>
<head>
<meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'DejaVu Sans', sans-serif; font-size: 11px; }
  .card {
    width: 215.9mm; height: 339.1mm;
    border: 2px solid #1a56db;
    border-radius: 8px;
    padding: 24px;
    display: flex; flex-direction: column;
    background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
    page-break-inside: avoid;
  }
  .header {
    text-align: center;
    border-bottom: 2px solid #1a56db;
    padding-bottom: 12px;
    margin-bottom: 12px;
  }
  .header h1 { font-size: 20px; color: #1e40af; font-weight: bold; }
  .header p { font-size: 9px; color: #6b7280; }
  .body { display: flex; gap: 16px; }
  .photo-box {
    width: 100px; height: 120px;
    border: 2px solid #1a56db;
    background: #f3f4f6;
    display: flex; align-items: center; justify-content: center;
    font-size: 9px; color: #9ca3af;
    text-align: center;
    flex-shrink: 0;
  }
  .info-table { flex: 1; width: 100%; }
  .info-row { display: flex; padding: 3px 0; border-bottom: 1px dotted #e5e7eb; }
  .info-label { font-weight: bold; color: #374151; width: 90px; font-size: 10px; }
  .info-value { color: #1f2937; font-size: 10px; }
  .barcode { text-align: center; padding: 12px 0; font-weight: bold; font-size: 14px; letter-spacing: 3px; }
  .barcode-text { font-family: 'Libre Barcode 39', 'Libre Barcode 128', monospace; font-size: 30px; color: #1a56db; }
  .footer { text-align: center; font-size: 8px; color: #9ca3af; padding-top: 8px; }
</style>
</head>
<body>
<div class="card">
  <div class="header">
    <h1>{{ $setting['institute_name'] ?? 'Coaching Center' }}</h1>
    <p>{{ $setting['institute_address'] ?? '' }} | {{ $setting['institute_phone'] ?? '' }}</p>
    <p style="font-weight:bold; font-size:11px; color:#1a56db; margin-top:4px;">STUDENT IDENTIFICATION CARD</p>
  </div>
  <div class="body">
    <div>
      <div class="photo-box">
        @if($student->photo)
          <img src="{{ public_path('storage/'.$student->photo) }}" style="max-width:100%; max-height:120px; object-fit:cover;">
        @else
          PHOTO
        @endif
      </div>
    </div>
    <div class="info-table">
      <div class="info-row"><span class="info-label">Name</span><span class="info-value">{{ $student->name }}</span></div>
      <div class="info-row"><span class="info-label">Student ID</span><span class="info-value">{{ $student->student_id }}</span></div>
      <div class="info-row"><span class="info-label">Phone</span><span class="info-value">{{ $student->phone }}</span></div>
      <div class="info-row"><span class="info-label">Gender</span><span class="info-value">{{ ucfirst($student->gender ?? 'N/A') }}</span></div>
      <div class="info-row"><span class="info-label">Blood Group</span><span class="info-value">{{ $student->blood_group ?? 'N/A' }}</span></div>
      <div class="info-row"><span class="info-label">Guardian</span><span class="info-value">{{ $student->guardian_name ?? 'N/A' }}</span></div>
      <div class="info-row"><span class="info-label">Guardian Phone</span><span class="info-value">{{ $student->guardian_phone ?? 'N/A' }}</span></div>
      <div class="info-row"><span class="info-label">Institution</span><span class="info-value">{{ $student->institution ?? 'N/A' }}</span></div>
    </div>
  </div>
  <div class="barcode">
    <div class="barcode-text">{{ $student->student_id }}</div>
  </div>
  <div class="footer">
    Valid for session {{ $setting['current_session'] ?? date('Y') }}. This card is property of the institution. Return if found.
  </div>
</div>
</body>
</html>