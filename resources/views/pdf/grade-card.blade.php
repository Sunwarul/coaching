<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Academic Report Card — {{ $student->name }}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: 'DejaVu Sans', Arial, sans-serif; font-size: 12px; color: #1a1a2e; padding: 20px; }
    .header { text-align: center; border-bottom: 3px double #1a56db; padding-bottom: 12px; margin-bottom: 16px; }
    .header h1 { font-size: 20px; color: #1a56db; margin-bottom: 4px; }
    .header p { font-size: 11px; color: #666; }
    .student-info { display: flex; justify-content: space-between; background: #f0f4ff; padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; border-left: 4px solid #1a56db; }
    .student-info .name { font-size: 16px; font-weight: bold; color: #1a1a2e; }
    .student-info .meta { font-size: 11px; color: #555; margin-top: 3px; }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 10px; margin-bottom: 16px; }
    .stat-box { background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 10px; text-align: center; }
    .stat-box .val { font-size: 20px; font-weight: bold; color: #1a56db; }
    .stat-box .lbl { font-size: 10px; color: #888; text-transform: uppercase; letter-spacing: 0.5px; margin-top: 4px; }
    .section-title { font-size: 13px; font-weight: bold; color: #1a56db; border-bottom: 2px solid #1a56db; padding-bottom: 4px; margin-bottom: 8px; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 12px; }
    th { background: #1a56db; color: white; padding: 6px 10px; text-align: left; font-size: 11px; }
    td { padding: 5px 10px; border-bottom: 1px solid #e2e8f0; }
    tr:nth-child(even) td { background: #f8fafc; }
    .grade-badge { display: inline-block; width: 28px; height: 28px; text-align: center; line-height: 28px; border-radius: 50%; font-weight: bold; font-size: 12px; }
    .grade-a { background: #dcfce7; color: #166534; } .grade-b { background: #fefce8; color: #854d0e; }
    .grade-c { background: #fff7ed; color: #9a3412; } .grade-f { background: #fee2e2; color: #991b1b; }
    .footer { text-align: center; margin-top: 16px; font-size: 9px; color: #aaa; border-top: 1px solid #eee; padding-top: 8px; }
  </style>
</head>
<body>
  <div class="header">
    <h1>{{ config('app.name', 'Coaching Center') }} — Academic Report Card</h1>
    <p>Progress Report for Academic Year {{ now()->format('Y') }}</p>
  </div>

  <div class="student-info">
    <div>
      <div class="name">{{ $student->name }}</div>
      <div class="meta">ID: {{ $student->student_id }} | Phone: {{ $student->phone }} | Gender: {{ ucfirst($student->gender ?? 'N/A') }}</div>
    </div>
    <div style="text-align:right">
      <div class="meta">Institution: {{ $student->institution ?: 'N/A' }}</div>
      <div class="meta">Blood Group: {{ $student->blood_group ?: 'N/A' }}</div>
    </div>
  </div>

  <div class="stats-grid">
    <div class="stat-box"><div class="val">{{ $stats['total_tests'] }}</div><div class="lbl">Total Exams</div></div>
    <div class="stat-box"><div class="val">{{ $stats['avg_score'] }}%</div><div class="lbl">Avg Score</div></div>
    <div class="stat-box"><div class="val">{{ $stats['attendance_rate'] }}%</div><div class="lbl">Attendance</div></div>
    <div class="stat-box"><div class="val">{{ $student->enrollments->count() }}</div><div class="lbl">Enrolled Batches</div></div>
  </div>

  @if($marksBySubject->count())
    <div class="section-title">Performance by Subject</div>
    @foreach($marksBySubject as $subjectGroup)
      <div style="margin-bottom:12px">
        <div style="font-weight:bold; padding:4px 0; color:#333; font-size:11px; border-bottom:1px dashed #ccc;">
          {{ $subjectGroup['subject'] }} &nbsp;|&nbsp; Avg: {{ $subjectGroup['avg_mark'] }}/100 &nbsp;|&nbsp; Tests: {{ $subjectGroup['tests'] }}
        </div>
        <table>
          <thead><tr><th>Exam</th><th>Date</th><th style="text-align:center">Obtained</th><th style="text-align:center">Total</th><th style="text-align:center">%</th><th style="text-align:center">Grade</th></tr></thead>
          <tbody>
            @foreach($subjectGroup['marks'] as $m)
              @php $gt = $m['pct'] >= 80 ? 'grade-a' : ($m['pct'] >= 60 ? 'grade-b' : ($m['pct'] >= 40 ? 'grade-c' : 'grade-f')); @endphp
              <tr>
                <td>{{ $m['exam'] }}</td>
                <td>{{ $m['date'] ? \Carbon\Carbon::parse($m['date'])->format('d M Y') : 'N/A' }}</td>
                <td style="text-align:center; font-weight:bold">{{ $m['obtained'] }}</td>
                <td style="text-align:center">{{ $m['total'] }}</td>
                <td style="text-align:center">{{ $m['pct'] }}%</td>
                <td style="text-align:center"><span class="grade-badge {{ $gt }}">{{ $m['grade'] }}</span></td>
              </tr>
            @endforeach
          </tbody>
        </table>
      </div>
    @endforeach
  @else
    <p style="text-align:center; color:#888; padding:30px;">No exam results available.</p>
  @endif

  <div class="footer">
    Generated on {{ $generated_at }} | {{ config('app.name', 'Coaching Center') }} | This document is computer-generated and does not require a signature.
  </div>
</body>
</html>