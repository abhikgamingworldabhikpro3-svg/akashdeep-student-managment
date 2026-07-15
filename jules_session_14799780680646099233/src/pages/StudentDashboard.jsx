import React, { useState, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { LogOut, User, CheckCircle, AlertCircle } from 'lucide-react';
import { useAuth } from '../AuthContext';

export default function StudentDashboard() {
  const { currentUser } = useAuth();
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudentData = async () => {
      if (!currentUser?.email) return;
      
      try {
        // Query the students collection for this user's email.
        const q = query(collection(db, 'students'), where('email', '==', currentUser.email.toLowerCase()));
        const querySnapshot = await getDocs(q);
        
        let found = null;
        if (!querySnapshot.empty) {
          const doc = querySnapshot.docs[0];
          found = { id: doc.id, ...doc.data() };
        } else {
          found = { name: currentUser.email.split('@')[0], hasPaid: false, error: 'Student record not found.' };
        }
        
        setStudentData(found);
      } catch (error) {
        console.error("Error fetching student:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, [currentUser]);

  const handleLogout = () => {
    auth.signOut();
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen p-4 md:p-8 max-w-4xl mx-auto flex flex-col items-center justify-center">
      <div className="w-full glossy-neo-card relative overflow-hidden">
        
        <button onClick={handleLogout} className="absolute top-6 right-6 glossy-neo p-3 text-slate-600 hover:text-red-500 transition-colors rounded-full z-10">
          <LogOut size={20} />
        </button>

        <div className="flex flex-col items-center mb-8 mt-4">
          <div className="w-20 h-20 rounded-full glossy-neo flex items-center justify-center mb-4 text-primary">
            <User size={40} />
          </div>
          <h1 className="text-3xl font-bold text-slate-800 text-center">Hello, {studentData?.name || 'Student'}</h1>
          <p className="text-slate-500 mt-2">Welcome to Akashdeep Math Classes</p>
        </div>

        <div className="max-w-md mx-auto w-full">
          <div className="bg-white/40 rounded-2xl p-6 border border-white/60 shadow-[inset_2px_2px_5px_rgba(0,0,0,0.05),inset_-2px_-2px_5px_rgba(255,255,255,0.8)]">
            <h3 className="text-lg font-semibold text-slate-700 mb-4 text-center">Current Fee Status</h3>
            
            {studentData?.hasPaid ? (
              <div className="flex flex-col items-center p-6 bg-green-50/50 rounded-xl border border-green-200">
                <CheckCircle size={48} className="text-green-500 mb-4" />
                <p className="text-xl font-bold text-green-700">Fees Paid</p>
                <p className="text-green-600/80 text-sm mt-2 text-center">Thank you for completing your payment!</p>
              </div>
            ) : (
              <div className="flex flex-col items-center p-6 bg-amber-50/50 rounded-xl border border-amber-200">
                <AlertCircle size={48} className="text-amber-500 mb-4" />
                <p className="text-xl font-bold text-amber-700">Payment Pending</p>
                <p className="text-amber-600/80 text-sm mt-2 text-center">Please clear your dues at the earliest.</p>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
