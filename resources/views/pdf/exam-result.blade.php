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
  .exam-info { display: grid; grid-template-columns: repeat(4, 1fr); gap: 8px; margin-bottom: 16px; padding: 10px; background: #eff6ff; border-radius: 6px; }
  .exam-info .item .label { font-size: 9px; color: #6b7280; text-transform: uppercase; }
  .exam-info .item .value { font-weight: bold; color: #1f2937; }
  table { width: 100%; border-collapse: collapse; margin-top: 12px; }
  th { background: #1a56db; color: white; padding: 7px 8px; font-size: 10px; text-align: left; }
  td { padding: 6px 8px; border-bottom: 1px solid #e5e7eb; }
  tr:nth-child(even) { background: #f9fafb; }
  .grade-a-plus { color: #15803d; font-weight: bold; }
  .grade-a { color: #16a34a; }
  .grade-b { color: #ca8a04; }
  .grade-c { color: #ea580c; }
  .grade-d { color: #dc2626; }
  .grade-f { color: #991b1b; font-weight: bold; }
  .footer { margin-top: 20px; text-align: center; font-size: 9px; color: #9ca3af; }
  .stats { display: flex; gap: 20px; margin-top: 14px; }
  .stat-box { padding: 8px 16px; background: #f3f4f6; border-radius: 6px; text-align: center; }
  .stat-box .num { font-size: 20px; font-weight: bold; color: #1a56db; }
  .stat-box .lbl { font-size: 9px; color: #6b7280; }
</style>
</head>
<body>
<div class="container">
  <div class="header">
    <h1>{{ $setting['institute_name'] ?? 'Coaching Center' }}</h1>
    <p>Result Sheet — {{ $setting['institute_address'] ?? '' }}</p>
    <p>Session: {{ $setting['current_session'] ?? '' }}</p>
  </div>
  <div class="exam-info">
    <div class="item"><div class="label">Exam</div><div class="value">{{ $exam->title }}</div></div>
    <div class="item"><div class="label">Batch</div><div class="value">{{ $exam->batch?->name ?? 'N/A' }}</div></div>
    <div class="item"><div class="label">Course</div><div class="value">{{ $exam->batch?->course?->name ?? 'N/A' }}</div></div>
    <div class="item"><div class="label">Date</div><div class="value">{{ \Carbon\Carbon::parse($exam->exam_date)->format('d M Y') }}</div></div>
    <div class="item"><div class="label">Total Mark</div><div class="value">{{ $exam->total_mark ?? 100 }}</div></div>
    <div class="item"><div class="label">Pass Mark</div><div class="value">{{ $exam->passing_mark ?? 33 }}</div></div>
    <div class="item"><div class="label">Type</div><div class="value">{{ ucfirst(str_replace('_',' ',$exam->type ?? 'N/A')) }}</div></div>
    <div class="item"><div class="label">Students</div><div class="value">{{ $marks->count() }}</div></div>
  </div>
  <table>
    <thead>
      <tr>
        <th style="width:40px">#</th>
        <th>Student Name</th>
        <th>Student ID</th>
        <th>Phone</th>
        <th style="text-align:right">Obtained</th>
        <th style="text-align:right">Full Mark</th>
        <th style="text-align:center">Grade</th>
        <th style="text-align:center">GPA</th>
        <th>Remarks</th>
      </tr>
    </thead>
    <tbody>
      @php $passed = 0; $failed = 0; @endphp
      @foreach($marks as $i => $mark)
        @php
          $gradeClass = match(true) {
            ($mark->obtained_mark / max($mark->full_mark,1) * 100) >= 80 => 'grade-a-plus',
            ($mark->obtained_mark / max($mark->full_mark,1) * 100) >= 70 => 'grade-a',
            ($mark->obtained_mark / max($mark->full_mark,1) * 100) >= 60 => 'grade-b',
            ($mark->obtained_mark / max($mark->full_mark,1) * 100) >= 50 => 'grade-c',
            ($mark->obtained_mark / max($mark->full_mark,1) * 100) >= 40 => 'grade-d',
            default => 'grade-f',
          };
          if (str_contains($gradeClass, 'grade-f')) $failed++; else $passed++;
        @endphp
        <tr>
          <td>{{ $i + 1 }}</td>
          <td>{{ $mark->student?->name ?? 'N/A' }}</td>
          <td>{{ $mark->student?->student_id ?? 'N/A' }}</td>
          <td>{{ $mark->student?->phone ?? 'N/A' }}</td>
          <td style="text-align:right; font-weight:bold">{{ $mark->obtained_mark }}</td>
          <td style="text-align:right">{{ $mark->full_mark }}</td>
          <td style="text-align:center" class="{{ $gradeClass }}">{{ $mark->grade ?? '—' }}</td>
          <td style="text-align:center">{{ $mark->gpa ?? '—' }}</td>
          <td>{{ $mark->remarks ?? '—' }}</td>
        </tr>
      @endforeach
    </tbody>
  </table>
  <div class="stats">
    <div class="stat-box"><div class="num">{{ $marks->count() }}</div><div class="lbl">Total Students</div></div>
    <div class="stat-box"><div class="num" style="color:#15803d">{{ $passed }}</div><div class="lbl">Passed</div></div>
    <div class="stat-box"><div class="num" style="color:#dc2626">{{ $failed }}</div><div class="lbl">Failed</div></div>
    <div class="stat-box"><div class="num">{{ $exam->passing_mark ?? 33 }}</div><div class="lbl">Pass Mark</div></div>
  </div>
  <div class="footer">
    <p>Generated on {{ now()->format('d M Y H:i') }} | {{ $setting['institute_name'] ?? '' }}</p>
  </div>
</div>
</body>
</html>