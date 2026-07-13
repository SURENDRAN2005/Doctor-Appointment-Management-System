import React, { useState, useEffect, createContext, useContext } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";
import axios from "axios";

// ✅ GLOBAL AXIOS INTERCEPTOR
axios.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      localStorage.clear();
      delete axios.defaults.headers.common['Authorization'];
      window.location.href = '/';
      alert('⚠️ Session expired. Please login again.');
    }
    return Promise.reject(error);
  }
);

const AuthContext = createContext();

export default function App() {
  const [user, setUser] = useState(() => {
    try {
      const storedUser = localStorage.getItem("user");
      const token = localStorage.getItem("token");
      if (storedUser && token) {
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        return JSON.parse(storedUser);
      }
    } catch (err) {
      console.error('Error loading user:', err);
    }
    return null;
  });

  const login = (userData, token) => {
    console.log('🔐 Login called:', userData);
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    setUser(userData);
  };

  const logout = () => {
    console.log('🚪 Logout called');
    localStorage.clear();
    delete axios.defaults.headers.common['Authorization'];
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout }}>
      <Navbar />
      <Routes>
        <Route path="/" element={!user ? <AuthForm /> : <Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={<RoleGate />} />
      </Routes>
    </AuthContext.Provider>
  );
}

/* ========================= AUTH FORM ========================= */
const AuthForm = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [form, setForm] = useState({ 
    name: "", email: "", password: "",
    role: "patient", specialization: "", experience: "", 
    fees: "", phone: "", address: ""
  });
  const [loading, setLoading] = useState(false);
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const submit = async (e) => {
  e.preventDefault();
  setLoading(true);
  try {
    const url = `http://localhost:5000/api/auth/${isLogin ? "login" : "register"}`;
    const res = await axios.post(url, form);
    
    // 🔍 ADD THESE DEBUG LOGS
    console.log('📩 Full response:', res);
    console.log('📩 Response status:', res.status);
    console.log('📩 Response data:', JSON.stringify(res.data, null, 2));
    
    if (isLogin) {
      if (res.data.token && res.data.user) {
        login(res.data.user, res.data.token);
        navigate("/dashboard");
      } else {
        console.error('❌ Missing token or user');
        console.error('❌ Response was:', res.data);
        alert('❌ ' + (res.data.message || 'Invalid response from server'));
      }
    } else {
      alert("✅ Registered successfully! Please login.");
      setIsLogin(true);
      setForm({ name: "", email: "", password: "", role: "patient", specialization: "", experience: "", fees: "", phone: "", address: "" });
    }
  } catch (err) {
    console.error('❌ Error:', err);
    console.error('❌ Error response:', err.response?.data);
    alert("❌ " + (err.response?.data?.message || "Error occurred"));
  } finally {
    setLoading(false);
  }
};

  return (
    <div style={{ minHeight: "calc(100vh - 80px)", display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", padding: "20px" }}>
      <div style={{ background: "white", borderRadius: "20px", boxShadow: "0 20px 60px rgba(0,0,0,0.3)", padding: "40px", width: "100%", maxWidth: "550px" }}>
        <div style={{ textAlign: "center", marginBottom: "30px" }}>
          <div style={{ fontSize: "48px", marginBottom: "10px" }}>🏥</div>
          <h2 style={{ fontSize: "28px", fontWeight: "700", color: "#1a202c", marginBottom: "8px" }}>{isLogin ? "Welcome Back!" : "Create Account"}</h2>
          <p style={{ color: "#718096", fontSize: "14px" }}>{isLogin ? "Sign in to continue to MedBook" : "Join us and start booking appointments"}</p>
        </div>
        <form onSubmit={submit}>
          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", marginBottom: "8px", color: "#4a5568", fontWeight: "500", fontSize: "14px" }}>👤 Full Name</label>
            <input type="text" placeholder="John Doe" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required autoComplete="off" style={{ width: "100%", padding: "12px 16px", border: "2px solid #e2e8f0", borderRadius: "10px", fontSize: "15px", boxSizing: "border-box" }} />
          </div>
          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", marginBottom: "8px", color: "#4a5568", fontWeight: "500", fontSize: "14px" }}>📧 Email Address</label>
            <input type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoComplete="off" style={{ width: "100%", padding: "12px 16px", border: "2px solid #e2e8f0", borderRadius: "10px", fontSize: "15px", boxSizing: "border-box" }} />
          </div>
          <div style={{ marginBottom: "20px" }}>
            <label style={{ display: "block", marginBottom: "8px", color: "#4a5568", fontWeight: "500", fontSize: "14px" }}>🔒 Password</label>
            <input type="password" placeholder="••••••••" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required autoComplete="new-password" style={{ width: "100%", padding: "12px 16px", border: "2px solid #e2e8f0", borderRadius: "10px", fontSize: "15px", boxSizing: "border-box" }} />
          </div>
          {!isLogin && (
            <div style={{ marginBottom: "20px" }}>
              <label style={{ display: "block", marginBottom: "8px", color: "#4a5568", fontWeight: "500", fontSize: "14px" }}>🎯 I am a</label>
              <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} style={{ width: "100%", padding: "12px 16px", border: "2px solid #e2e8f0", borderRadius: "10px", fontSize: "15px", boxSizing: "border-box", background: "white", cursor: "pointer" }}>
                <option value="patient">👤 Patient</option>
                <option value="doctor">👨‍⚕️ Doctor</option>
              </select>
            </div>
          )}
          {!isLogin && form.role === "doctor" && (
            <div style={{ borderTop: "2px solid #e2e8f0", paddingTop: "24px", marginBottom: "20px" }}>
              <h3 style={{ fontSize: "16px", fontWeight: "600", color: "#667eea", marginBottom: "16px" }}>👨‍⚕️ Doctor Information</h3>
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", marginBottom: "8px", color: "#4a5568", fontWeight: "500", fontSize: "14px" }}>🏥 Specialization</label>
                <input type="text" placeholder="Cardiology" value={form.specialization} onChange={(e) => setForm({ ...form, specialization: e.target.value })} required={form.role === "doctor"} style={{ width: "100%", padding: "12px 16px", border: "2px solid #e2e8f0", borderRadius: "10px", fontSize: "15px", boxSizing: "border-box" }} />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "16px" }}>
                <div>
                  <label style={{ display: "block", marginBottom: "8px", color: "#4a5568", fontWeight: "500", fontSize: "14px" }}>⏱️ Experience (years)</label>
                  <input type="number" placeholder="5" min="0" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} required={form.role === "doctor"} style={{ width: "100%", padding: "12px 16px", border: "2px solid #e2e8f0", borderRadius: "10px", fontSize: "15px", boxSizing: "border-box" }} />
                </div>
                <div>
                  <label style={{ display: "block", marginBottom: "8px", color: "#4a5568", fontWeight: "500", fontSize: "14px" }}>💰 Fees ($)</label>
                  <input type="number" placeholder="100" min="0" value={form.fees} onChange={(e) => setForm({ ...form, fees: e.target.value })} required={form.role === "doctor"} style={{ width: "100%", padding: "12px 16px", border: "2px solid #e2e8f0", borderRadius: "10px", fontSize: "15px", boxSizing: "border-box" }} />
                </div>
              </div>
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", marginBottom: "8px", color: "#4a5568", fontWeight: "500", fontSize: "14px" }}>📱 Phone</label>
                <input type="tel" placeholder="+1 (555) 123-4567" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} style={{ width: "100%", padding: "12px 16px", border: "2px solid #e2e8f0", borderRadius: "10px", fontSize: "15px", boxSizing: "border-box" }} />
              </div>
              <div style={{ marginBottom: "16px" }}>
                <label style={{ display: "block", marginBottom: "8px", color: "#4a5568", fontWeight: "500", fontSize: "14px" }}>📍 Address</label>
                <textarea placeholder="123 Medical Center Dr" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} rows="3" style={{ width: "100%", padding: "12px 16px", border: "2px solid #e2e8f0", borderRadius: "10px", fontSize: "15px", boxSizing: "border-box", resize: "vertical" }} />
              </div>
            </div>
          )}
          <button type="submit" disabled={loading} style={{ width: "100%", padding: "14px", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white", border: "none", borderRadius: "10px", fontSize: "16px", fontWeight: "600", cursor: loading ? "not-allowed" : "pointer", opacity: loading ? 0.7 : 1, marginTop: "8px" }}>
            {loading ? "⏳ Please wait..." : (isLogin ? "🔐 Sign In" : "🎉 Create Account")}
          </button>
        </form>
        <div style={{ textAlign: "center", marginTop: "24px", paddingTop: "24px", borderTop: "1px solid #e2e8f0" }}>
          <p style={{ color: "#718096", fontSize: "14px" }}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <span onClick={() => { setIsLogin(!isLogin); setForm({ name: "", email: "", password: "", role: "patient", specialization: "", experience: "", fees: "", phone: "", address: "" }); }} style={{ color: "#667eea", fontWeight: "600", cursor: "pointer", textDecoration: "underline" }}>
              {isLogin ? "Sign up" : "Sign in"}
            </span>
          </p>
        </div>
      </div>
    </div>
  );
};

/* ========================= ROLE GATE ========================= */
const RoleGate = () => {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/" />;
  if (user.role === "patient") return <PatientHome />;
  if (user.role === "doctor") return <DoctorDashboard />;
  if (user.role === "admin") return <AdminDashboard />;
  return <Navigate to="/" />;
};

/* ========================= PATIENT HOME ========================= */
const PatientHome = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    axios.get("http://localhost:5000/api/doctors/getAllDoctors")
      .then(res => { setDoctors(res.data.doctors || []); setLoading(false); })
      .catch(err => { console.error("Error:", err); setLoading(false); });
  }, []);
  const book = async (id, doctorName) => {
    const token = localStorage.getItem("token");
    const date = prompt("Enter appointment date (YYYY-MM-DD):", "2026-03-20");
    const time = prompt("Enter appointment time:", "10:00 AM");
    if (!date || !time) return;
    try {
      await axios.post("http://localhost:5000/api/appointments/book", {
        doctorId: id, date, time, reason: "General consultation"
      }, { headers: { Authorization: `Bearer ${token}` }});
      alert(`✅ Appointment booked with Dr. ${doctorName}`);
    } catch (err) {
      alert("❌ " + (err.response?.data?.message || "Booking failed"));
    }
  };
  return (
    <div style={{ minHeight: "calc(100vh - 80px)", background: "#f7fafc", padding: "40px 20px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <h2 style={{ fontSize: "32px", fontWeight: "700", color: "#1a202c", marginBottom: "10px" }}>👨‍⚕️ Available Doctors</h2>
        <p style={{ color: "#718096", marginBottom: "30px" }}>Book an appointment with our expert healthcare professionals</p>
        {loading ? (
          <div style={{ textAlign: "center", padding: "60px" }}><p style={{ color: "#718096" }}>Loading doctors...</p></div>
        ) : doctors.length === 0 ? (
          <div style={{ textAlign: "center", padding: "60px" }}><p style={{ color: "#718096" }}>No doctors available</p></div>
        ) : (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "24px" }}>
            {doctors.map(d => (
              <div key={d._id} style={{ background: "white", borderRadius: "16px", padding: "24px", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}>
                <div style={{ width: "80px", height: "80px", borderRadius: "50%", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "36px", marginBottom: "16px" }}>👨‍⚕️</div>
                <h3 style={{ fontSize: "20px", fontWeight: "700", color: "#1a202c", marginBottom: "8px" }}>Dr. {d.name}</h3>
                <p style={{ color: "#667eea", fontWeight: "600", fontSize: "14px", marginBottom: "12px" }}>{d.specialization}</p>
                <div style={{ display: "flex", gap: "16px", marginBottom: "16px", fontSize: "14px", color: "#718096" }}><span>⏱️ {d.experience} years</span><span>💰 ${d.fees}</span></div>
                <button onClick={() => book(d._id, d.name)} style={{ width: "100%", padding: "12px", background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white", border: "none", borderRadius: "8px", fontSize: "15px", fontWeight: "600", cursor: "pointer" }}>📅 Book Appointment</button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

/* ========================= DOCTOR DASHBOARD ========================= */
const DoctorDashboard = () => (
  <div style={{ minHeight: "calc(100vh - 80px)", background: "#f7fafc", padding: "40px 20px" }}>
    <div style={{ maxWidth: "800px", margin: "0 auto", textAlign: "center" }}>
      <div style={{ fontSize: "64px", marginBottom: "16px" }}>👨‍⚕️</div>
      <h2 style={{ fontSize: "32px", fontWeight: "700", color: "#1a202c", marginBottom: "12px" }}>Doctor Dashboard</h2>
      <p style={{ color: "#718096", fontSize: "16px", marginBottom: "32px" }}>View your patients and appointments</p>
    </div>
  </div>
);

/* ========================= ADMIN PANEL ========================= */
const AdminPanel = () => (
  <div style={{ minHeight: "calc(100vh - 80px)", background: "#f7fafc", padding: "40px 20px" }}>
    <div style={{ maxWidth: "800px", margin: "0 auto", textAlign: "center" }}>
      <div style={{ fontSize: "64px", marginBottom: "16px" }}>🔧</div>
      <h2 style={{ fontSize: "32px", fontWeight: "700", color: "#1a202c", marginBottom: "12px" }}>Admin Control Panel</h2>
      <p style={{ color: "#718096", fontSize: "16px", marginBottom: "32px" }}>Manage doctors and users</p>
    </div>
  </div>
);

/* ========================= NAVBAR ========================= */
const Navbar = () => {
  const { user, logout } = useContext(AuthContext);
  return (
    <nav style={{ background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)", color: "white", padding: "16px 24px", boxShadow: "0 2px 8px rgba(0,0,0,0.1)", position: "sticky", top: 0, zIndex: 1000 }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
          <span style={{ fontSize: "28px" }}>🏥</span>
          <h1 style={{ fontSize: "24px", fontWeight: "700", margin: 0 }}>MedBook</h1>
        </div>
        {user && (
          <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "8px", background: "rgba(255,255,255,0.2)", padding: "8px 16px", borderRadius: "20px" }}>
              <span style={{ fontSize: "20px" }}>{user.role === "doctor" ? "👨‍⚕️" : user.role === "admin" ? "🔧" : "👤"}</span>
              <span style={{ fontWeight: "500" }}>{user.name}</span>
            </div>
            <button onClick={logout} style={{ background: "white", color: "#667eea", border: "none", padding: "10px 20px", borderRadius: "8px", fontWeight: "600", cursor: "pointer" }}>🚪 Logout</button>
          </div>
        )}
      </div>
    </nav>
  );
};

/* ========================= ADMIN DASHBOARD ========================= */
const AdminDashboard = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  const fetchDoctors = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      console.log('🔑 Fetching with token:', token ? token.substring(0, 20) + '...' : 'NO TOKEN');
      if (!token) {
        alert('⚠️ No token found');
        navigate('/');
        return;
      }
      const res = await axios.get('http://localhost:5000/api/doctors/admin/all', {
        headers: { 'Authorization': `Bearer ${token}`, 'Content-Type': 'application/json' },
        timeout: 10000
      });
      console.log('✅ Response:', res.data);
      if (res.data.success) {
        setDoctors(res.data.doctors || []);
      }
      setLoading(false);
    } catch (err) {
      console.error('❌ Error details:', { message: err.message, status: err.response?.status, data: err.response?.data });
      if (err.response?.status === 401) {
        localStorage.clear();
        delete axios.defaults.headers.common['Authorization'];
        alert('⚠️ Session expired');
        navigate('/');
      } else {
        alert('❌ Error: ' + (err.response?.data?.message || err.message));
      }
      setLoading(false);
    }
  };

  useEffect(() => { fetchDoctors(); }, []);

  const verifyDoctor = async (doctorId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/doctors/verify/${doctorId}`, {}, { headers: { Authorization: `Bearer ${token}` } });
      alert('✅ Doctor verified successfully!');
      fetchDoctors();
    } catch (err) { alert('❌ Failed to verify doctor'); }
  };

  const deleteDoctor = async (doctorId) => {
    if (window.confirm('Are you sure you want to delete this doctor?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`http://localhost:5000/api/doctors/${doctorId}`, { headers: { Authorization: `Bearer ${token}` } });
        alert('✅ Doctor deleted successfully!');
        fetchDoctors();
      } catch (err) { alert('❌ Failed to delete doctor'); }
    }
  };

  return (
    <div style={{ minHeight: "calc(100vh - 80px)", background: "#f7fafc", padding: "40px 20px" }}>
      <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "16px", marginBottom: "30px" }}>
          <span style={{ fontSize: "48px" }}>🔧</span>
          <div><h2 style={{ fontSize: "32px", fontWeight: "700", color: "#1a202c" }}>Admin Dashboard</h2><p style={{ color: "#718096" }}>Manage doctors and verify accounts</p></div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "20px", marginBottom: "40px" }}>
          <div style={{ background: "white", padding: "24px", borderRadius: "12px", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}><div style={{ fontSize: "32px", marginBottom: "8px" }}>👨‍⚕️</div><div style={{ fontSize: "24px", fontWeight: "700", color: "#667eea" }}>{doctors.length}</div><div style={{ color: "#718096", fontSize: "14px" }}>Total Doctors</div></div>
          <div style={{ background: "white", padding: "24px", borderRadius: "12px", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}><div style={{ fontSize: "32px", marginBottom: "8px" }}>✅</div><div style={{ fontSize: "24px", fontWeight: "700", color: "#48bb78" }}>{doctors.filter(d => d.isVerified).length}</div><div style={{ color: "#718096", fontSize: "14px" }}>Verified</div></div>
          <div style={{ background: "white", padding: "24px", borderRadius: "12px", boxShadow: "0 4px 6px rgba(0,0,0,0.05)" }}><div style={{ fontSize: "32px", marginBottom: "8px" }}>⏳</div><div style={{ fontSize: "24px", fontWeight: "700", color: "#ed8936" }}>{doctors.filter(d => !d.isVerified).length}</div><div style={{ color: "#718096", fontSize: "14px" }}>Pending</div></div>
        </div>
        <div style={{ background: "white", borderRadius: "12px", boxShadow: "0 4px 6px rgba(0,0,0,0.05)", overflow: "hidden" }}>
          <div style={{ padding: "20px", borderBottom: "1px solid #e2e8f0", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <h3 style={{ fontSize: "18px", fontWeight: "600", color: "#1a202c" }}>Doctor Registrations</h3>
            <button onClick={fetchDoctors} style={{ padding: "8px 16px", background: "#667eea", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontWeight: "500" }}>🔄 Refresh</button>
          </div>
          {loading ? (
            <div style={{ padding: "40px", textAlign: "center" }}><p style={{ color: "#718096" }}>Loading doctors...</p></div>
          ) : doctors.length === 0 ? (
            <div style={{ padding: "40px", textAlign: "center" }}><p style={{ color: "#718096" }}>No doctors registered yet</p></div>
          ) : (
            <div style={{ overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "collapse" }}>
                <thead style={{ background: "#f7fafc" }}>
                  <tr>
                    <th style={{ padding: "12px 20px", textAlign: "left", color: "#4a5568", fontSize: "14px", fontWeight: "600" }}>Doctor</th>
                    <th style={{ padding: "12px 20px", textAlign: "left", color: "#4a5568", fontSize: "14px", fontWeight: "600" }}>Specialization</th>
                    <th style={{ padding: "12px 20px", textAlign: "left", color: "#4a5568", fontSize: "14px", fontWeight: "600" }}>Experience</th>
                    <th style={{ padding: "12px 20px", textAlign: "left", color: "#4a5568", fontSize: "14px", fontWeight: "600" }}>Fees</th>
                    <th style={{ padding: "12px 20px", textAlign: "left", color: "#4a5568", fontSize: "14px", fontWeight: "600" }}>Status</th>
                    <th style={{ padding: "12px 20px", textAlign: "left", color: "#4a5568", fontSize: "14px", fontWeight: "600" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((doctor) => (
                    <tr key={doctor._id} style={{ borderTop: "1px solid #e2e8f0" }}>
                      <td style={{ padding: "16px 20px" }}><div style={{ fontWeight: "600", color: "#1a202c" }}>{doctor.name}</div><div style={{ fontSize: "13px", color: "#718096" }}>{doctor.email}</div></td>
                      <td style={{ padding: "16px 20px", color: "#4a5568" }}>{doctor.specialization}</td>
                      <td style={{ padding: "16px 20px", color: "#4a5568" }}>{doctor.experience} years</td>
                      <td style={{ padding: "16px 20px", color: "#4a5568" }}>${doctor.fees}</td>
                      <td style={{ padding: "16px 20px" }}>
                        <span style={{ padding: "4px 12px", borderRadius: "20px", fontSize: "12px", fontWeight: "600", background: doctor.isVerified ? "#c6f6d5" : "#feebc8", color: doctor.isVerified ? "#22543d" : "#744210" }}>
                          {doctor.isVerified ? "✅ Verified" : "⏳ Pending"}
                        </span>
                      </td>
                      <td style={{ padding: "16px 20px" }}>
                        {!doctor.isVerified && <button onClick={() => verifyDoctor(doctor._id)} style={{ padding: "6px 12px", background: "#48bb78", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "500", marginRight: "8px" }}>✓ Verify</button>}
                        <button onClick={() => deleteDoctor(doctor._id)} style={{ padding: "6px 12px", background: "#f56565", color: "white", border: "none", borderRadius: "6px", cursor: "pointer", fontSize: "13px", fontWeight: "500" }}>🗑️ Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};