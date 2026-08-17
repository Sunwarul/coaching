export function formatNumber(num: number | string | null | undefined): string {
  if (num === null || num === undefined) return '0';
  const number = typeof num === 'string' ? parseFloat(num) : num;
  return new Intl.NumberFormat('en-BD').format(number);
}

export function formatCurrency(amount: number | string | null | undefined, symbol: string = '৳'): string {
  return `${symbol} ${formatNumber(amount)}`;
}

export function formatDate(date: string | Date | null | undefined, format: 'short' | 'long' = 'short'): string {
  if (!date) return '';
  const d = new Date(date);
  
  if (format === 'short') {
    return d.toLocaleDateString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  }
  
  return d.toLocaleDateString('en-BD', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatTime(time: string | Date | null | undefined): string {
  if (!time) return '';
  const d = new Date(time);
  return d.toLocaleTimeString('en-BD', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}

export function getStatusSeverity(status: string): 'success' | 'info' | 'warning' | 'danger' | 'secondary' | 'contrast' | undefined {
  const map: Record<string, 'success' | 'info' | 'warning' | 'danger' | 'secondary' | 'contrast'> = {
    active: 'success',
    completed: 'info',
    pending: 'warning',
    cancelled: 'danger',
    inactive: 'secondary',
    present: 'success',
    absent: 'danger',
    late: 'warning',
    passed: 'success',
    failed: 'danger',
    graduated: 'info',
  };
  return map[status.toLowerCase()] || 'secondary';
}

export function getPaymentMethodLabel(method: string): string {
  const labels: Record<string, string> = {
    cash: 'Cash',
    bank_transfer: 'Bank Transfer',
    mobile_banking: 'Mobile Banking',
    card: 'Card',
    bkash: 'bKash',
    nagad: 'Nagad',
    rocket: 'Rocket',
  };
  return labels[method] || method;
}

export function calculateGrade(mark: number, total: number = 100): string {
  const percentage = (mark / total) * 100;
  if (percentage >= 80) return 'A+';
  if (percentage >= 70) return 'A';
  if (percentage >= 60) return 'A-';
  if (percentage >= 50) return 'B';
  if (percentage >= 40) return 'C';
  if (percentage >= 33) return 'D';
  return 'F';
}

export function calculateGPA(mark: number, total: number = 100): number {
  const percentage = (mark / total) * 100;
  if (percentage >= 80) return 5.0;
  if (percentage >= 70) return 4.0;
  if (percentage >= 60) return 3.5;
  if (percentage >= 50) return 3.0;
  if (percentage >= 40) return 2.0;
  if (percentage >= 33) return 1.0;
  return 0.0;
}

export function generateStudentId(year: number = new Date().getFullYear(), sequence: number): string {
  return `${year}${String(sequence).padStart(4, '0')}`;
}

export function getInitials(name: string): string {
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: ReturnType<typeof setTimeout>;
  return (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

export function throttle<T extends (...args: any[]) => any>(
  func: T,
  limit: number
): (...args: Parameters<T>) => void {
  let inThrottle = false;
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args);
      inThrottle = true;
      setTimeout(() => { inThrottle = false; }, limit);
    }
  };
}

export function getMonthName(month: number): string {
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];
  return months[month - 1] || '';
}

export function getBanglaMonth(month: number): string {
  const months = [
    'জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন',
    'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'
  ];
  return months[month - 1] || '';
}

export function calculateDueAmount(totalAmount: number, paidAmount: number, discount: number = 0): number {
  return Math.max(0, totalAmount - paidAmount - discount);
}

export function validatePhone(phone: string): boolean {
  const bangladeshPhoneRegex = /^(\+88)?01[3-9]\d{8}$/;
  return bangladeshPhoneRegex.test(phone.replace(/\s/g, ''));
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function getAttendanceStats(records: { status: string }[]): { present: number; absent: number; percentage: number } {
  const present = records.filter((r) => r.status === 'present').length;
  const absent = records.filter((r) => r.status === 'absent').length;
  const total = records.length;
  const percentage = total > 0 ? Math.round((present / total) * 100) : 0;
  return { present, absent, percentage };
}

export function sortByDate<T extends { [key: string]: any }>(
  items: T[],
  key: keyof T,
  order: 'asc' | 'desc' = 'asc'
): T[] {
  return [...items].sort((a, b) => {
    const dateA = new Date(a[key]).getTime();
    const dateB = new Date(b[key]).getTime();
    return order === 'asc' ? dateA - dateB : dateB - dateA;
  });
}

export function groupBy<T>(items: T[], key: keyof T): Record<string, T[]> {
  return items.reduce((groups, item) => {
    const groupKey = String(item[key]);
    if (!groups[groupKey]) {
      groups[groupKey] = [];
    }
    groups[groupKey].push(item);
    return groups;
  }, {} as Record<string, T[]>);
}