import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from 'primereact/button';
import { Tag } from 'primereact/tag';
import { studentApi } from './api';
import { useStudentAuth } from './useStudentAuth';
import type { StudentResult } from './types';

export function PortalResults() {
  const { isAuthenticated } = useStudentAuth();
  const navigate = useNavigate();
  const [results, setResults] = useState<StudentResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) { navigate('/portal/login'); return; }
    studentApi.getResults().then(res => {
      setResults(Array.isArray(res.data) ? res.data : []);
    }).catch(() => setResults([])).finally(() => setLoading(false));
  }, [isAuthenticated, navigate]);

  const handleGradeCard = async () => {
    setDownloading(true);
    try { await studentApi.downloadGradeCard(); }
    catch { alert('Failed to download grade card.'); }
    finally { setDownloading(false); }
  };

  const resultsGrouped = results.reduce((acc: Record<string, StudentResult[]>, r: StudentResult) => {
    const key = r.exam?.title || r.exam_id ? `Exam #${r.exam_id}` : 'Unknown';
    if (!acc[key]) acc[key] = [];
    acc[key].push(r);
    return acc;
  }, {});

  const overallAvg = results.length > 0
    ? (results.reduce((s, r) => s + Number(r.obtained_mark || 0), 0) / results.reduce((s, r) => s + Number(r.total_mark || 1), 0) * 100).toFixed(1)
    : '0';

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="max-w-lg mx-auto flex items-center gap-3">
          <Button icon="pi pi-arrow-left" className="p-button-text p-button-sm" onClick={() => navigate('/portal')} />
          <div>
            <h1 className="font-bold text-gray-800 text-sm">Results</h1>
            <p className="text-xs text-gray-500">Exam performance</p>
          </div>
        </div>
      </header>
      <main className="max-w-lg mx-auto p-4 space-y-4">
        <div className="bg-purple-600 rounded-xl p-4 text-white">
          <div className="flex justify-between items-center">
            <div>
              <div className="text-sm text-purple-100">Overall Score</div>
              <div className="text-2xl font-bold">{overallAvg}%</div>
            </div>
            <Button label="Grade Card PDF" icon="pi pi-file-pdf" size="small"
              onClick={handleGradeCard} loading={downloading}
              className="bg-white text-purple-600 border-0 hover:bg-purple-50" />
          </div>
        </div>
        {Object.entries(resultsGrouped).map(([examTitle, examResults]) => (
          <div key={examTitle} className="bg-white rounded-xl border border-gray-200 overflow-hidden">
            <div className="px-4 py-3 border-b border-gray-100">
              <div className="font-semibold text-gray-800 text-sm">{examTitle}</div>
              <div className="text-xs text-gray-500">
                {(examResults as StudentResult[])[0]?.exam?.batch?.name || ''}
                {(examResults as StudentResult[])[0]?.exam?.subject?.name ? ` — ${(examResults as StudentResult[])[0].exam.subject.name}` : ''}
              </div>
            </div>
            <div className="divide-y divide-gray-100">
              {(examResults as StudentResult[]).map(result => {
                const pct = result.total_mark > 0 ? Math.round((result.obtained_mark / result.total_mark) * 100) : 0;
                return (
                  <div key={result.id} className="px-4 py-3 flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-gray-800">{result.exam?.subject?.name || 'Subject'}</div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="font-bold text-sm">{result.obtained_mark}/{result.total_mark}</div>
                        <div className="text-xs text-gray-500">{pct}%</div>
                      </div>
                      {result.grade && (
                        <Tag value={result.grade} severity={pct >= 80 ? 'success' : pct >= 60 ? 'info' : pct >= 40 ? 'warning' : 'danger'} />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
        {results.length === 0 && !loading && (
          <div className="text-center py-12 text-gray-400 text-sm">No exam results found.</div>
        )}
      </main>
    </div>
  );
}