export function formatCurrency(amount: number, currency = 'BDT'): string {
  if (currency === 'BDT') return `৳ ${amount.toLocaleString('en-BD', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
  return `${currency} ${amount.toLocaleString()}`;
}

export function downloadFile(url: string, filename: string) {
  const token = localStorage.getItem('auth_token');
  let path = url;
  if (url.startsWith('http')) {
    path = url;
  } else {
    path = `/api${url.replace(/^\/api\//, '/')}`;
  }
  return fetch(path, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then(res => {
      if (!res.ok) throw new Error('Download failed');
      return res.blob();
    })
    .then(blob => {
      const objUrl = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = objUrl;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(objUrl);
    });
}