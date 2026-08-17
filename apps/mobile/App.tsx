import { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, ActivityIndicator, Alert, ScrollView, Modal } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import api from '@coaching/shared';
import type { Student, Batch, Enrollment, Payment, Course, Teacher, Expense, Exam, Attendance } from '@coaching/shared';

const Stack = createNativeStackNavigator();

function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please enter email and password');
      return;
    }
    setLoading(true);
    try {
      await api.login(email, password);
      navigation.replace('Dashboard');
    } catch (error: any) {
      Alert.alert('Error', error.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.loginBox}>
        <Text style={styles.title}>Coaching Center</Text>
        <Text style={styles.subtitle}>Sign in to your account</Text>
        <TextInput
          style={styles.input}
          placeholder="Email"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
        <TextInput
          style={styles.input}
          placeholder="Password"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />
        <TouchableOpacity style={styles.button} onPress={handleLogin} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Sign In</Text>}
        </TouchableOpacity>
      </View>
    </View>
  );
}

function DashboardScreen({ navigation }: any) {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  const loadDashboard = async () => {
    try {
      const response = await api.getDashboard();
      setStats(response);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const menuItems = [
    { name: 'Students', icon: '👥', screen: 'Students' },
    { name: 'Courses', icon: '📖', screen: 'Courses' },
    { name: 'Batches', icon: '📚', screen: 'Batches' },
    { name: 'Teachers', icon: '👨‍🏫', screen: 'Teachers' },
    { name: 'Enrollments', icon: '📝', screen: 'Enrollments' },
    { name: 'Attendance', icon: '✅', screen: 'Attendance' },
    { name: 'Payments', icon: '💳', screen: 'Payments' },
    { name: 'Expenses', icon: '💰', screen: 'Expenses' },
    { name: 'Exams', icon: '📋', screen: 'Exams' },
    { name: 'Reports', icon: '📊', screen: 'Reports' },
    { name: 'Settings', icon: '⚙️', screen: 'Settings' },
  ];

  if (loading) {
    return <View style={styles.container}><ActivityIndicator size="large" color="#3b82f6" /></View>;
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Dashboard</Text>
        <Text style={styles.welcomeText}>Welcome to Coaching Center</Text>
      </View>
      <View style={styles.statsRow}>
        <View style={styles.statCard}><Text style={styles.statNumber}>{stats?.total_students || 0}</Text><Text style={styles.statLabel}>Students</Text></View>
        <View style={styles.statCard}><Text style={styles.statNumber}>{stats?.total_teachers || 0}</Text><Text style={styles.statLabel}>Teachers</Text></View>
        <View style={styles.statCard}><Text style={styles.statNumber}>{stats?.total_batches || 0}</Text><Text style={styles.statLabel}>Batches</Text></View>
      </View>
      <FlatList
        data={menuItems}
        numColumns={2}
        keyExtractor={(item) => item.name}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.menuItem} onPress={() => navigation.navigate(item.screen)}>
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={styles.menuText}>{item.name}</Text>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.menuList}
      />
    </View>
  );
}

function StudentsScreen() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = async () => {
    try {
      const response = await api.getStudents();
      setStudents(response.data || []);
    } catch (error) {
      console.error('Failed to load students:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <View style={styles.container}><ActivityIndicator size="large" color="#3b82f6" /></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>Students</Text>
      <FlatList
        data={students}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <Text style={styles.itemTitle}>{item.name}</Text>
            <Text style={styles.itemSubtitle}>{item.phone}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No students found</Text>}
      />
    </View>
  );
}

function BatchesScreen() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBatches();
  }, []);

  const loadBatches = async () => {
    try {
      const response = await api.getBatches();
      setBatches(response.data || []);
    } catch (error) {
      console.error('Failed to load batches:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <View style={styles.container}><ActivityIndicator size="large" color="#3b82f6" /></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>Batches</Text>
      <FlatList
        data={batches}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <Text style={styles.itemTitle}>{item.name}</Text>
            <Text style={styles.itemSubtitle}>{item.course?.name}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No batches found</Text>}
      />
    </View>
  );
}

function CoursesScreen() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadCourses();
  }, []);

  const loadCourses = async () => {
    try {
      const response = await api.getCourses();
      setCourses(response.data || []);
    } catch (error) {
      console.error('Failed to load courses:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <View style={styles.container}><ActivityIndicator size="large" color="#3b82f6" /></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>Courses</Text>
      <FlatList
        data={courses}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <Text style={styles.itemTitle}>{item.name}</Text>
            <Text style={styles.itemSubtitle}>Code: {item.code} | Fee: ৳{item.fee}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No courses found</Text>}
      />
    </View>
  );
}

function TeachersScreen() {
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTeachers();
  }, []);

  const loadTeachers = async () => {
    try {
      const response = await api.getTeachers();
      setTeachers(response.data || []);
    } catch (error) {
      console.error('Failed to load teachers:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <View style={styles.container}><ActivityIndicator size="large" color="#3b82f6" /></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>Teachers</Text>
      <FlatList
        data={teachers}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <Text style={styles.itemTitle}>{item.name}</Text>
            <Text style={styles.itemSubtitle}>{item.phone} | {item.qualification}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No teachers found</Text>}
      />
    </View>
  );
}

function EnrollmentsScreen() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEnrollments();
  }, []);

  const loadEnrollments = async () => {
    try {
      const response = await api.getEnrollments();
      setEnrollments(response.data || []);
    } catch (error) {
      console.error('Failed to load enrollments:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <View style={styles.container}><ActivityIndicator size="large" color="#3b82f6" /></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>Enrollments</Text>
      <FlatList
        data={enrollments}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <Text style={styles.itemTitle}>{item.student?.name}</Text>
            <Text style={styles.itemSubtitle}>{item.batch?.name} | {item.enrollment_date}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No enrollments found</Text>}
      />
    </View>
  );
}

function AttendanceScreen({ navigation }: any) {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedBatch, setSelectedBatch] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadBatches();
  }, []);

  const loadBatches = async () => {
    try {
      const response = await api.getBatches();
      setBatches(response.data || []);
      if (response.data?.length) {
        setSelectedBatch(response.data[0].id);
      }
    } catch (error) {
      console.error('Failed to load batches:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (selectedBatch) {
      loadStudents();
    }
  }, [selectedBatch]);

  const loadStudents = async () => {
    try {
      const response = await api.getBatchStudents(selectedBatch!);
      setStudents(response.data || []);
    } catch (error) {
      console.error('Failed to load students:', error);
    }
  };

  const markAttendance = async (studentId: number, status: 'present' | 'absent') => {
    try {
      await api.markAttendance({
        student_id: studentId,
        batch_id: selectedBatch!,
        date: new Date().toISOString().split('T')[0],
        status,
      });
      Alert.alert('Success', 'Attendance marked successfully');
    } catch (error) {
      console.error('Failed to mark attendance:', error);
      Alert.alert('Error', 'Failed to mark attendance');
    }
  };

  if (loading) {
    return <View style={styles.container}><ActivityIndicator size="large" color="#3b82f6" /></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>Attendance</Text>
      <ScrollView>
        {batches.map((batch) => (
          <TouchableOpacity
            key={batch.id}
            style={[styles.menuItem, selectedBatch === batch.id && styles.selectedItem]}
            onPress={() => setSelectedBatch(batch.id)}
          >
            <Text style={[styles.menuText, selectedBatch === batch.id && styles.selectedText]}>{batch.name}</Text>
          </TouchableOpacity>
        ))}
        <Text style={styles.sectionTitle}>Students</Text>
        {students.map((student) => (
          <View key={student.id} style={styles.listItem}>
            <Text style={styles.itemTitle}>{student.name}</Text>
            <View style={styles.buttonRow}>
              <TouchableOpacity style={[styles.actionButton, styles.presentButton]} onPress={() => markAttendance(student.id, 'present')}>
                <Text style={styles.buttonText}>Present</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionButton, styles.absentButton]} onPress={() => markAttendance(student.id, 'absent')}>
                <Text style={styles.buttonText}>Absent</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
        {students.length === 0 && <Text style={styles.emptyText}>No students in this batch</Text>}
      </ScrollView>
    </View>
  );
}

function ExpensesScreen() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    try {
      const response = await api.getExpenses();
      setExpenses(response.data || []);
    } catch (error) {
      console.error('Failed to load expenses:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <View style={styles.container}><ActivityIndicator size="large" color="#3b82f6" /></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>Expenses</Text>
      <FlatList
        data={expenses}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.itemSubtitle}>৳{item.amount} - {item.expense_date}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No expenses found</Text>}
      />
    </View>
  );
}

function ExamsScreen() {
  const [exams, setExams] = useState<Exam[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadExams();
  }, []);

  const loadExams = async () => {
    try {
      const response = await api.getExams();
      setExams(response.data || []);
    } catch (error) {
      console.error('Failed to load exams:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <View style={styles.container}><ActivityIndicator size="large" color="#3b82f6" /></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>Exams</Text>
      <FlatList
        data={exams}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <Text style={styles.itemTitle}>{item.title}</Text>
            <Text style={styles.itemSubtitle}>{item.exam_date} | {item.total_mark} marks</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No exams found</Text>}
      />
    </View>
  );
}

function ReportsScreen({ navigation }: any) {
  const reportItems = [
    { name: 'Student Report', type: 'students' },
    { name: 'Payment Report', type: 'payments' },
    { name: 'Expense Report', type: 'expenses' },
    { name: 'Attendance Report', type: 'attendance' },
    { name: 'Financial Report', type: 'financial' },
  ];

  const generateReport = async (type: string) => {
    try {
      let data: any[] = [];
      switch (type) {
        case 'students':
          const studentsRes = await api.getStudents();
          data = studentsRes.data || [];
          break;
        case 'payments':
          const paymentsRes = await api.getPayments();
          data = paymentsRes.data || [];
          break;
        case 'expenses':
          const expensesRes = await api.getExpenses();
          data = expensesRes.data || [];
          break;
        case 'attendance':
          const attendanceRes = await api.getAttendances();
          data = attendanceRes.data || [];
          break;
        case 'financial':
          const stats = await api.getDashboard();
          data = stats.monthly_data || [];
          break;
      }
      Alert.alert('Report', `${type} report: ${data.length} records found`);
    } catch (error) {
      console.error('Failed to generate report:', error);
      Alert.alert('Error', 'Failed to generate report');
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>Reports</Text>
      <FlatList
        data={reportItems}
        keyExtractor={(item) => item.type}
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.listItem} onPress={() => generateReport(item.type)}>
            <Text style={styles.itemTitle}>{item.name}</Text>
            <Text style={styles.itemSubtitle}>Tap to generate</Text>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

function SettingsScreen() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await api.getSettings();
      setSettings(response);
    } catch (error) {
      console.error('Failed to load settings:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <View style={styles.container}><ActivityIndicator size="large" color="#3b82f6" /></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>Settings</Text>
      <View style={styles.listItem}>
        <Text style={styles.itemTitle}>{settings?.institute_name || 'Coaching Center'}</Text>
        <Text style={styles.itemSubtitle}>{settings?.institute_address || 'Address not set'}</Text>
        <Text style={styles.itemSubtitle}>{settings?.institute_phone || 'Phone not set'}</Text>
        <Text style={styles.itemSubtitle}>{settings?.institute_email || 'Email not set'}</Text>
      </View>
    </View>
  );
}

function PaymentsScreen() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPayments();
  }, []);

  const loadPayments = async () => {
    try {
      const response = await api.getPayments();
      setPayments(response.data || []);
    } catch (error) {
      console.error('Failed to load payments:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <View style={styles.container}><ActivityIndicator size="large" color="#3b82f6" /></View>;
  }

  return (
    <View style={styles.container}>
      <Text style={styles.screenTitle}>Payments</Text>
      <FlatList
        data={payments}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.listItem}>
            <Text style={styles.itemTitle}>{item.student?.name}</Text>
            <Text style={styles.itemSubtitle}>৳{item.paid_amount} - {item.payment_date}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>No payments found</Text>}
      />
    </View>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return (
    <NavigationContainer>
      <Stack.Navigator>
        {!isAuthenticated ? (
          <Stack.Screen name="Login" options={{ headerShown: false }}>
            {(props) => <LoginScreen {...props} setAuth={setIsAuthenticated} />}
          </Stack.Screen>
        ) : (
          <>
            <Stack.Screen name="Dashboard" component={DashboardScreen} options={{ headerShown: false }} />
            <Stack.Screen name="Students" component={StudentsScreen} options={{ title: 'Students' }} />
            <Stack.Screen name="Courses" component={CoursesScreen} options={{ title: 'Courses' }} />
            <Stack.Screen name="Batches" component={BatchesScreen} options={{ title: 'Batches' }} />
            <Stack.Screen name="Teachers" component={TeachersScreen} options={{ title: 'Teachers' }} />
            <Stack.Screen name="Enrollments" component={EnrollmentsScreen} options={{ title: 'Enrollments' }} />
            <Stack.Screen name="Attendance" component={AttendanceScreen} options={{ title: 'Attendance' }} />
            <Stack.Screen name="Payments" component={PaymentsScreen} options={{ title: 'Payments' }} />
            <Stack.Screen name="Expenses" component={ExpensesScreen} options={{ title: 'Expenses' }} />
            <Stack.Screen name="Exams" component={ExamsScreen} options={{ title: 'Exams' }} />
            <Stack.Screen name="Reports" component={ReportsScreen} options={{ title: 'Reports' }} />
            <Stack.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f8fafc' },
  loginBox: { backgroundColor: '#fff', borderRadius: 12, padding: 24, margin: 20, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 8 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginBottom: 8, color: '#1e40af' },
  subtitle: { fontSize: 14, textAlign: 'center', marginBottom: 24, color: '#64748b' },
  input: { backgroundColor: '#f1f5f9', borderRadius: 8, padding: 14, marginBottom: 16, fontSize: 16 },
  button: { backgroundColor: '#3b82f6', borderRadius: 8, padding: 16, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  header: { backgroundColor: '#3b82f6', padding: 20, paddingTop: 50 },
  headerTitle: { fontSize: 24, fontWeight: 'bold', color: '#fff' },
  welcomeText: { fontSize: 14, color: '#bfdbfe', marginTop: 4 },
  statsRow: { flexDirection: 'row', padding: 16, gap: 12 },
  statCard: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 16, alignItems: 'center', elevation: 2 },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: '#3b82f6' },
  statLabel: { fontSize: 12, color: '#64748b', marginTop: 4 },
  menuList: { padding: 16 },
  menuItem: { flex: 1, backgroundColor: '#fff', borderRadius: 12, padding: 20, margin: 6, alignItems: 'center', elevation: 2 },
  menuIcon: { fontSize: 32, marginBottom: 8 },
  menuText: { fontSize: 14, fontWeight: '600', color: '#334155' },
  screenTitle: { fontSize: 20, fontWeight: 'bold', padding: 16, color: '#1e293b' },
  listItem: { backgroundColor: '#fff', borderRadius: 8, padding: 16, marginHorizontal: 16, marginBottom: 8, elevation: 1 },
  itemTitle: { fontSize: 16, fontWeight: '600', color: '#1e293b' },
  itemSubtitle: { fontSize: 14, color: '#64748b', marginTop: 4 },
  emptyText: { textAlign: 'center', color: '#94a3b8', marginTop: 40 },
  selectedItem: { backgroundColor: '#3b82f6' },
  selectedText: { color: '#fff' },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: '#1e293b', padding: 16, marginTop: 8 },
  buttonRow: { flexDirection: 'row', gap: 8, marginTop: 8 },
  actionButton: { flex: 1, padding: 8, borderRadius: 6, alignItems: 'center' },
  presentButton: { backgroundColor: '#10b981' },
  absentButton: { backgroundColor: '#dc2626' },
});
