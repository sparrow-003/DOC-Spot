import React, { useEffect, useState } from 'react';
import { AppointmentStatus, UserRole } from '../constants';
import { mockDb } from '../services/mockDb';
import { X, Check, Star, Gift, Download, FileText, Loader2, Briefcase, Stethoscope } from 'lucide-react';
import clsx from 'clsx';
import { PlaybackModal } from '../components/PlaybackModal';
import { PatientHero } from '../components/patient/PatientHero';
import { PatientStats } from '../components/patient/PatientStats';
import { PatientAppointments } from '../components/patient/PatientAppointments';

export const DashboardPatient = ({ user }) => {
  const [appointments, setAppointments] = useState([]);
  const [recordings, setRecordings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [playbackRecord, setPlaybackRecord] = useState(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [selectedAptId, setSelectedAptId] = useState(null);
  const [selectedDocId, setSelectedDocId] = useState(null);
  const [rating, setRating] = useState(5);
  const [tipAmount, setTipAmount] = useState(0); 
  const [reviewText, setReviewText] = useState('');
  const [showPrescription, setShowPrescription] = useState(false);
  const [currentPrescription, setCurrentPrescription] = useState('');
  const [currentDocName, setCurrentDocName] = useState('');

  const [showApplyModal, setShowApplyModal] = useState(false);
  const [appData, setAppData] = useState({ specialization: 'General Physician', experience: '', fees: '', hospital: '', phone: '' });
  const [appStatus, setAppStatus] = useState('idle');

  const refresh = async () => {
    const aptData = await mockDb.getAppointments(user.id, UserRole.PATIENT);
    setAppointments(aptData);
    const allCalls = await mockDb.getCallRecords();
    const myCalls = allCalls.filter(c => c.callerId === user.id || c.receiverId === user.id);
    setRecordings(myCalls);
    setLoading(false);
  };

  useEffect(() => { refresh(); }, [user.id]);

  const openReviewModal = (apt) => {
      setSelectedAptId(apt.id);
      setSelectedDocId(apt.doctorId);
      setReviewModalOpen(true);
      setRating(5);
      setTipAmount(0);
      setReviewText('');
  };

  const submitReview = async () => {
      if(selectedAptId && selectedDocId) {
          setIsSubmitting(true);
          await new Promise(r => setTimeout(r, 800));
          if (tipAmount > 0) await mockDb.addTip(selectedAptId, tipAmount);
          await mockDb.addReview(selectedAptId, selectedDocId, rating);
          setReviewModalOpen(false);
          await refresh();
          setIsSubmitting(false);
      }
  };

  const submitApplication = async (e) => {
      e.preventDefault();
      setAppStatus('submitting');
      try {
          await mockDb.applyAsDoctor({ ...appData, userId: user.id });
          setAppStatus('success');
          setTimeout(() => { setShowApplyModal(false); setAppStatus('idle'); }, 2000);
      } catch (e) {
          alert(e.message);
          setAppStatus('idle');
      }
  };

  const openPrescription = (apt) => {
      if (apt.prescription) {
          setCurrentPrescription(apt.prescription);
          setCurrentDocName(apt.doctorName);
          setShowPrescription(true);
      }
  };

  const nextAppointment = appointments.filter(a => [AppointmentStatus.ACCEPTED, AppointmentStatus.IN_PROGRESS].includes(a.status)).sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0];
  const completedCount = appointments.filter(a => a.status === AppointmentStatus.COMPLETED).length;
  const prescriptionCount = appointments.filter(a => a.prescription).length;

  if (loading) return <div className="min-h-screen flex flex-col items-center justify-center space-y-4"><Loader2 className="w-10 h-10 text-emerald-500 animate-spin" /><p className="text-slate-500 font-medium">Loading Patient Portal...</p></div>;

  return (
    <div className="space-y-8 max-w-7xl mx-auto animate-fade-in relative pb-10">
      <PatientHero user={user} />
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="space-y-8">
              <PatientStats nextAppointment={nextAppointment} completedCount={completedCount} prescriptionCount={prescriptionCount} />
              {!user.isDoctor && (
                  <div className="bg-gradient-to-br from-blue-600 to-indigo-700 rounded-3xl p-6 shadow-xl text-white relative overflow-hidden">
                      <div className="relative z-10">
                          <h3 className="text-xl font-bold mb-2 flex items-center gap-2"><Briefcase className="w-5 h-5" /> Join Medical Team</h3>
                          <p className="text-blue-100 text-sm mb-4">Are you a qualified doctor? Apply now to start consulting on DocSpot.</p>
                          <button onClick={() => setShowApplyModal(true)} className="bg-white text-blue-600 px-6 py-2 rounded-xl font-bold text-sm hover:shadow-lg transition-all active:scale-95">Apply as Doctor</button>
                      </div>
                      <Stethoscope className="absolute -bottom-6 -right-6 w-32 h-32 text-white opacity-10 rotate-12" />
                  </div>
              )}
          </div>
          <PatientAppointments user={user} appointments={appointments} recordings={recordings} loading={loading} onOpenPlayback={setPlaybackRecord} onOpenReview={openReviewModal} onOpenPrescription={openPrescription} />
      </div>

      {showApplyModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-fade-in p-4">
              <div className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2rem] p-8 shadow-2xl border border-slate-200 dark:border-slate-800 animate-scale-in relative">
                  <button onClick={() => setShowApplyModal(false)} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-full"><X className="w-5 h-5"/></button>
                  <div className="text-center mb-6"><h3 className="text-2xl font-bold text-slate-900 dark:text-white">Doctor Application</h3><p className="text-slate-500 text-sm">Join our network of professionals.</p></div>
                  {appStatus === 'success' ? (
                      <div className="text-center py-8"><Check className="w-16 h-16 text-emerald-500 mx-auto mb-4" /><h3 className="text-xl font-bold text-emerald-600">Application Sent!</h3></div>
                  ) : (
                      <form onSubmit={submitApplication} className="space-y-4">
                          <div className="grid grid-cols-2 gap-4"><input required className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 outline-none dark:text-white" placeholder="Specialization" value={appData.specialization} onChange={e => setAppData({...appData, specialization: e.target.value})} /><input required type="number" className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 outline-none dark:text-white" placeholder="Years Exp" value={appData.experience} onChange={e => setAppData({...appData, experience: e.target.value})} /></div>
                          <input required type="number" className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 outline-none dark:text-white" placeholder="Fees ($)" value={appData.fees} onChange={e => setAppData({...appData, fees: e.target.value})} />
                          <input required className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 outline-none dark:text-white" placeholder="Current Hospital" value={appData.hospital} onChange={e => setAppData({...appData, hospital: e.target.value})} />
                          <input required type="tel" className="w-full p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 outline-none dark:text-white" placeholder="Phone" value={appData.phone} onChange={e => setAppData({...appData, phone: e.target.value})} />
                          <button disabled={appStatus === 'submitting'} className="w-full py-3 bg-blue-600 text-white rounded-xl font-bold shadow-lg hover:bg-blue-500 transition-all">{appStatus === 'submitting' ? <Loader2 className="w-5 h-5 animate-spin mx-auto"/> : 'Submit Application'}</button>
                      </form>
                  )}
              </div>
          </div>
      )}
      <PlaybackModal record={playbackRecord} onClose={() => setPlaybackRecord(null)} />
      {reviewModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm animate-fade-in p-4">
              <div className="bg-white dark:bg-slate-900 w-full max-w-md p-6 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 animate-slide-up relative">
                  <button onClick={() => setReviewModalOpen(false)} className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 dark:hover:text-white rounded-full"><X className="w-5 h-5"/></button>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-2 text-center">Rate Your Experience</h3>
                  <div className="flex justify-center space-x-2 my-6">{[1, 2, 3, 4, 5].map((star) => (<button key={star} onClick={() => setRating(star)} className={`transition-all hover:scale-110 p-1 ${rating >= star ? 'text-amber-400 fill-current' : 'text-slate-200 dark:text-slate-700'}`}><Star className="w-10 h-10" /></button>))}</div>
                  <button onClick={submitReview} disabled={isSubmitting} className="w-full bg-emerald-600 text-white py-3.5 rounded-xl font-bold hover:bg-emerald-500 transition-all flex items-center justify-center">{isSubmitting ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Submit Review'}</button>
              </div>
          </div>
      )}
      {showPrescription && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/70 backdrop-blur-md animate-fade-in p-4">
              <div className="bg-white dark:bg-slate-900 w-full max-w-2xl rounded-3xl shadow-2xl overflow-hidden animate-scale-in flex flex-col max-h-[90vh]">
                  <div className="bg-emerald-600 p-6 flex justify-between items-start text-white"><div><h2 className="text-2xl font-bold flex items-center gap-2"><FileText className="w-6 h-6"/> Medical Prescription</h2><p className="text-emerald-100 mt-1">Issued by {currentDocName}</p></div><button onClick={() => setShowPrescription(false)} className="text-white/80 hover:text-white bg-white/10 hover:bg-white/20 p-2 rounded-full"><X className="w-6 h-6"/></button></div>
                  <div className="p-8 overflow-y-auto bg-white text-slate-900 font-serif"><pre className="whitespace-pre-wrap font-serif text-lg leading-relaxed">{currentPrescription}</pre></div>
              </div>
          </div>
      )}
    </div>
  );
};