import React, { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, getDocs, updateDoc, doc, addDoc } from 'firebase/firestore';
import { LogOut, CheckCircle, MessageCircle, Plus, Users } from 'lucide-react';
import { auth } from '../firebase';

export default function TeacherDashboard() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newStudentName, setNewStudentName] = useState('');
  const [newStudentPhone, setNewStudentPhone] = useState('');
  const [newStudentEmail, setNewStudentEmail] = useState('');

  const fetchStudents = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, 'students'));
      const studentData = [];
      querySnapshot.forEach((doc) => {
        studentData.push({ id: doc.id, ...doc.data() });
      });
      setStudents(studentData);
    } catch (error) {
      console.error("Error fetching students:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const handleLogout = () => {
    auth.signOut();
  };

  const togglePaymentStatus = async (studentId, currentStatus) => {
    try {
      const studentRef = doc(db, 'students', studentId);
      await updateDoc(studentRef, {
        hasPaid: !currentStatus,
        lastUpdated: new Date().toISOString()
      });
      // Optimistic update
      setStudents(students.map(s => 
        s.id === studentId ? { ...s, hasPaid: !currentStatus } : s
      ));
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const notifyStudent = (phone, name) => {
    const message = encodeURIComponent(`Hello ${name}, this is a gentle reminder from Akashdeep Math Classes regarding your pending fee payment. Please ensure it is cleared soon. Thank you!`);
    const whatsappUrl = `https://wa.me/${phone}?text=${message}`;
    window.open(whatsappUrl, '_blank');
  };

  const addStudent = async (e) => {
    e.preventDefault();
    if (!newStudentName || !newStudentPhone || !newStudentEmail) return;
    
    try {
      const docRef = await addDoc(collection(db, 'students'), {
        name: newStudentName,
        phone: newStudentPhone,
        email: newStudentEmail.toLowerCase(),
        hasPaid: false,
        createdAt: new Date().toISOString()
      });
      setStudents([...students, { id: docRef.id, name: newStudentName, phone: newStudentPhone, email: newStudentEmail.toLowerCase(), hasPaid: false }]);
      setNewStudentName('');
      setNewStudentPhone('');
      setNewStudentEmail('');
    } catch (error) {
      console.error("Error adding student:", error);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-6xl mx-auto">
      <header className="flex justify-between items-center mb-8 glossy-neo-card p-6">
        <div>
          <h1 className="text-3xl font-bold text-primary-dark">Teacher Dashboard</h1>
          <p className="text-slate-500">Welcome back, Akashdeep Sir</p>
        </div>
        <button onClick={handleLogout} className="glossy-neo p-3 text-slate-600 hover:text-red-500 transition-colors rounded-full">
          <LogOut size={24} />
        </button>
      </header>

      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-1">
          <div className="glossy-neo-card">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 glossy-neo rounded-xl text-primary">
                <Plus size={24} />
              </div>
              <h2 className="text-xl font-bold">Add Student</h2>
            </div>
            
            <form onSubmit={addStudent} className="flex flex-col gap-4">
              <div className="flex flex-col">
                <label className="text-sm font-medium text-slate-600 mb-1 ml-2">Name</label>
                <input
                  type="text"
                  required
                  className="glossy-neo-input"
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  placeholder="Student Name"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-sm font-medium text-slate-600 mb-1 ml-2">Email</label>
                <input
                  type="email"
                  required
                  className="glossy-neo-input"
                  value={newStudentEmail}
                  onChange={(e) => setNewStudentEmail(e.target.value)}
                  placeholder="student@example.com"
                />
              </div>
              <div className="flex flex-col">
                <label className="text-sm font-medium text-slate-600 mb-1 ml-2">WhatsApp Number</label>
                <input
                  type="text"
                  required
                  className="glossy-neo-input"
                  value={newStudentPhone}
                  onChange={(e) => setNewStudentPhone(e.target.value)}
                  placeholder="e.g. 919876543210"
                />
              </div>
              <button type="submit" className="glossy-neo-btn mt-2">
                Add to Class
              </button>
            </form>
          </div>
        </div>

        <div className="md:col-span-2">
          <div className="glossy-neo-card">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 glossy-neo rounded-xl text-primary">
                <Users size={24} />
              </div>
              <h2 className="text-xl font-bold">Student Roster</h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/40">
                    <th className="py-4 px-2 font-semibold text-slate-600">Student</th>
                    <th className="py-4 px-2 font-semibold text-slate-600">Status</th>
                    <th className="py-4 px-2 font-semibold text-slate-600">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student) => (
                    <tr key={student.id} className="border-b border-white/20 hover:bg-white/10 transition-colors">
                      <td className="py-4 px-2">
                        <div className="font-medium">{student.name}</div>
                        <div className="text-sm text-slate-500">{student.phone}</div>
                      </td>
                      <td className="py-4 px-2">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm font-medium ${student.hasPaid ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>
                          {student.hasPaid ? 'Paid' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-4 px-2">
                        <div className="flex gap-2">
                          <button
                            onClick={() => togglePaymentStatus(student.id, student.hasPaid)}
                            className={`p-2 rounded-xl transition-all ${student.hasPaid ? 'bg-white/40 text-slate-400 hover:text-slate-600' : 'bg-green-100 text-green-600 hover:bg-green-200 shadow-sm'}`}
                            title="Mark Paid/Unpaid"
                          >
                            <CheckCircle size={20} />
                          </button>
                          
                          {!student.hasPaid && (
                            <button
                              onClick={() => notifyStudent(student.phone, student.name)}
                              className="p-2 rounded-xl bg-blue-100 text-blue-600 hover:bg-blue-200 shadow-sm transition-all"
                              title="Notify via WhatsApp"
                            >
                              <MessageCircle size={20} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {students.length === 0 && (
                    <tr>
                      <td colSpan="3" className="py-8 text-center text-slate-500">
                        No students added yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
