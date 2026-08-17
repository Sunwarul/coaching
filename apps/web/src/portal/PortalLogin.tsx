import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { InputText } from 'primereact/inputtext';
import { Password } from 'primereact/password';
import { Button } from 'primereact/button';
import { studentApi } from './api';
import { useStudentAuth } from './useStudentAuth';

export function PortalLogin() {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { setAuth } = useStudentAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await studentApi.login(identifier, password);
      setAuth(res.data.student, res.data.token);
      navigate('/portal');
    } catch (err: any) {
      setError(err.response?.data?.message || err.response?.data?.errors?.identifier?.[0] || 'Login failed. Check your student ID or phone number.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="w-full max-w-sm">
        <div className="bg-white rounded-2xl shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <i className="pi pi-book text-white text-2xl"></i>
            </div>
            <h1 className="text-xl font-bold text-gray-800">Student Portal</h1>
            <p className="text-gray-500 text-sm mt-1">Sign in with your student ID or phone</p>
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            {error && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-sm">
                {error}
              </div>
            )}

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Student ID or Phone</label>
              <InputText value={identifier} onChange={e => setIdentifier(e.target.value)} className="w-full" placeholder="e.g., 20250001 or 01XXXXXXXXX" required />
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 block mb-1">Password</label>
              <Password value={password} onChange={e => setPassword(e.target.value)} className="w-full" inputClassName="w-full" feedback={false} required />
              <p className="text-xs text-gray-400 mt-1">Default password is your phone number</p>
            </div>

            <Button type="submit" label="Sign In" loading={loading} className="w-full mt-2" />
          </form>

          <div className="text-center mt-6">
            <a href="/login" className="text-sm text-blue-600 hover:underline">Admin Login</a>
          </div>
        </div>
      </div>
    </div>
  );
}