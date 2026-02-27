import React, { useState, useEffect } from 'react';
import { mockDb } from '../services/mockDb';
import { MapPin, Star, Search, Sparkles, Loader2, Calendar, Clock, ChevronRight, AlertCircle, CheckCircle2, ChevronLeft, Stethoscope, ShieldCheck, Upload, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { generateSymptomSummary } from '../services/geminiService';
import clsx from 'clsx';

const COMMON_REASONS = ["General Checkup", "Fever / Cold / Flu", "Skin Issue / Rash", "Stomach Pain / Gastric", "Headache / Migraine", "Follow-up Visit"];

export const BookAppointment = ({ user }) => {
  const [doctors, setDoctors] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [selectedReason, setSelectedReason] = useState(COMMON_REASONS[0]);
  const [customReason, setCustomReason] = useState('');
  const [selectedDate, setSelectedDate] = useState(null);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [documentName, setDocumentName] = useState('');
  const [documentData, setDocumentData] = useState('');
  const [dateDates, setDateDates] = useState([]);
  const [aiSummary, setAiSummary] = useState('');
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [isBooking, setIsBooking] = useState(false);
  const [step, setStep] = useState(1); 
  const navigate = useNavigate();

  useEffect(() => {
    mockDb.getDoctors().then(setDoctors);
    const dates = [];
    const today = new Date();
    for (let i = 0; i < 14; i++) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        dates.push(d);
    }
    setDateDates(dates);
  }, []);

  useEffect(() => {
    if (selectedDoctor && selectedDate) {
      const dateStr = selectedDate.toISOString().split('T')[0];
      mockDb.generateSlots(selectedDoctor.id, dateStr).then(setAvailableSlots);
      setSelectedSlot('');
    }
  }, [selectedDate, selectedDoctor]);

  const handleFileChange = (e) => {
      const file = e.target.files[0];
      if (file) {
          setDocumentName(file.name);
          const reader = new FileReader();
          reader.onloadend = () => { setDocumentData(reader.result); };
          reader.readAsDataURL(file);
      }
  };

  const handleBook = async (e) => {
    e.preventDefault();
    const finalReason = selectedReason === 'Other' ? customReason : selectedReason;
    if (!selectedDoctor || !selectedDate || !selectedSlot || !finalReason) return;
    setIsBooking(true);
    await new Promise(resolve => setTimeout(resolve, 800));
    await mockDb.createAppointment({
      patientId: user.id,
      patientName: user.name,
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      doctorAvatar: selectedDoctor.avatar,
      date: selectedDate.toISOString().split('T')[0],
      time: selectedSlot,
      reason: aiSummary ? `${finalReason}\n\n[AI Summary]: ${aiSummary}` : finalReason,
      type: 'Online',
      aiSummary: aiSummary,
      document: documentData
    });
    setIsBooking(false);
    navigate('/patient-dashboard');
  };

  const handleAiSummarize = async () => {
    const textToSummarize = selectedReason === 'Other' ? customReason : selectedReason;
    if (!textToSummarize) return;
    setIsSummarizing(true);
    const summary = await generateSymptomSummary(textToSummarize);
    setAiSummary(summary);
    setIsSummarizing(false);
  };

  const filteredDoctors = doctors.filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()) || d.specialization.toLowerCase().includes(searchTerm.toLowerCase()));
  const isDateAvailable = (date) => {
      if (!selectedDoctor) return false;
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      return selectedDoctor.availableDays.includes(dayName);
  };

  return (
    <div className="max-w-7xl mx-auto pb-10 min-h-screen">
      {step === 1 && (
        <div className="animate-fade-in space-y-8">
           <div className="relative rounded-[2.5rem] bg-slate-900 dark:bg-black p-8 md:p-12 overflow-hidden shadow-2xl">
               <div className="relative z-10 max-w-2xl">
                   <h1 className="text-4xl md:text-5xl font-bold text-white mb-4 leading-tight">Find the perfect <br/><span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">Specialist for You</span></h1>
                   <div className="relative mt-8 group"><div className="relative flex items-center bg-white dark:bg-slate-900 rounded-xl p-2 shadow-xl"><Search className="h-6 w-6 text-slate-400 ml-3" /><input type="text" placeholder="Search by doctor name, specialty, or hospital..." className="w-full pl-4 pr-4 py-3 bg-transparent border-none focus:ring-0 text-slate-900 dark:text-white placeholder-slate-400 text-lg" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} /></div></div>
               </div>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredDoctors.map((doc, idx) => (
                <div key={doc.id} onClick={() => { setSelectedDoctor(doc); setStep(2); }} className="group relative bg-white dark:bg-slate-900 rounded-[2rem] p-6 border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 cursor-pointer overflow-hidden">
                  <div className="flex justify-between items-start mb-4"><div className="relative"><img src={doc.avatar} alt={doc.name} className="w-20 h-20 rounded-2xl object-cover border-4 border-white dark:border-slate-900 shadow-md" /><div className="absolute -bottom-2 -right-2 bg-emerald-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border-2 border-white dark:border-slate-900 flex items-center gap-1 shadow-sm"><ShieldCheck className="w-3 h-3" /> Verified</div></div><div className="flex flex-col items-end gap-1"><span className="flex items-center gap-1 bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 px-2 py-1 rounded-lg text-xs font-bold"><Star className="w-3 h-3 fill-current" /> {doc.rating}</span><span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">{doc.reviews} Reviews</span></div></div>
                  <div className="mb-4"><h3 className="text-xl font-bold text-slate-900 dark:text-white mb-1">{doc.name}</h3><p className="text-emerald-600 dark:text-emerald-400 font-medium text-sm">{doc.specialization}</p></div>
                  <div className="flex items-center justify-between pt-4 border-t border-slate-100 dark:border-slate-800"><div><p className="text-xs text-slate-400 uppercase font-bold">Consultation</p><p className="text-lg font-bold text-slate-900 dark:text-white">${doc.fees}</p></div><button className="w-10 h-10 rounded-full bg-slate-900 dark:bg-white text-white dark:text-slate-900 flex items-center justify-center"><ChevronRight className="w-5 h-5" /></button></div>
                </div>
              ))}
           </div>
        </div>
      )}

      {step === 2 && selectedDoctor && (
        <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-12 gap-8 relative">
           <div className="lg:col-span-4 xl:col-span-3">
               <div className="sticky top-28 space-y-6">
                   <button onClick={() => setStep(1)} className="flex items-center text-slate-500 hover:text-slate-900 dark:hover:text-white transition-colors text-sm font-medium group"><ChevronLeft className="w-4 h-4 mr-2" /> Back to Doctors</button>
                   <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 shadow-2xl border border-slate-100 dark:border-slate-800 relative overflow-hidden">
                       <div className="flex flex-col items-center text-center">
                           <div className="relative mb-4"><img src={selectedDoctor.avatar} className="w-32 h-32 rounded-[2rem] object-cover shadow-2xl border-4 border-white dark:border-slate-800" /></div>
                           <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-1">{selectedDoctor.name}</h2>
                           <p className="text-emerald-600 dark:text-emerald-400 font-medium mb-4">{selectedDoctor.specialization}</p>
                           <div className="w-full flex items-center justify-between bg-slate-900 dark:bg-white text-white dark:text-slate-900 p-4 rounded-2xl"><span className="text-xs font-medium opacity-80">Consultation Fee</span><span className="text-xl font-bold">${selectedDoctor.fees}</span></div>
                       </div>
                   </div>
               </div>
           </div>

           <div className="lg:col-span-8 xl:col-span-9 space-y-8">
               <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 md:p-10 shadow-xl border border-slate-100 dark:border-slate-800 relative overflow-hidden">
                   <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-3"><Calendar className="w-5 h-5" /> Select Date & Time</h2>
                   <div className="mb-10"><div className="flex gap-4 overflow-x-auto pb-4 snap-x hide-scrollbar">{dateDates.map((date, i) => { const available = isDateAvailable(date); const isSelected = selectedDate?.toDateString() === date.toDateString(); return (<button key={i} onClick={() => available && setSelectedDate(date)} disabled={!available} className={clsx("flex-shrink-0 w-[4.5rem] h-24 rounded-[1.5rem] flex flex-col items-center justify-center gap-1 transition-all duration-300 snap-center border-2 relative overflow-hidden group", isSelected ? "bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-900 dark:border-white shadow-xl scale-105 ring-4 ring-emerald-500/20" : available ? "bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-100 dark:border-slate-700 hover:border-emerald-400 dark:hover:border-emerald-500 hover:shadow-lg" : "bg-slate-50 dark:bg-slate-900/50 text-slate-300 dark:text-slate-600 border-transparent cursor-not-allowed grayscale opacity-60")}><span className="text-[10px] font-bold uppercase tracking-wider opacity-80">{date.toLocaleDateString('en-US', { weekday: 'short' })}</span><span className="text-2xl font-bold">{date.getDate()}</span><div className={clsx("w-1.5 h-1.5 rounded-full mt-1", isSelected ? "bg-emerald-400" : available ? "bg-emerald-500" : "bg-slate-300 dark:bg-slate-700")}></div></button>); })}</div></div>
                   {selectedDate ? (<div className="animate-slide-up"><div className="flex items-center justify-between mb-6"><h3 className="font-bold text-slate-800 dark:text-slate-200">Available Slots</h3><span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-900/30 px-3 py-1 rounded-full border border-emerald-100 dark:border-emerald-800">{availableSlots.filter(s => s.available).length} spots left</span></div>{availableSlots.length > 0 ? (<div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">{availableSlots.map((slot) => (<button key={slot.time} disabled={!slot.available} onClick={() => setSelectedSlot(slot.time)} className={clsx("relative py-4 rounded-xl border flex flex-col items-center justify-center transition-all duration-200 group overflow-hidden", selectedSlot === slot.time ? "bg-emerald-500 text-white border-emerald-500 shadow-lg shadow-emerald-500/30 scale-105" : slot.available ? "bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-emerald-400 hover:shadow-md" : "bg-slate-50 dark:bg-slate-900 border-slate-100 dark:border-slate-800 text-slate-300 dark:text-slate-600 cursor-not-allowed")}><div className="flex items-center gap-2"><Clock className={clsx("w-4 h-4", selectedSlot === slot.time ? "text-white" : "text-slate-400")} /><span className="font-bold text-sm tracking-wide">{slot.time}</span></div></button>))}</div>) : (<div className="p-6 bg-amber-50 dark:bg-amber-900/10 border border-amber-100 dark:border-amber-800/30 rounded-2xl flex items-center justify-center gap-3 text-amber-800 dark:text-amber-400"><AlertCircle className="w-6 h-6" /><span className="font-medium">Doctor is fully booked for this day.</span></div>)}</div>) : (<div className="h-40 flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50/50 dark:bg-slate-900/50"><Calendar className="w-10 h-10 mb-2 opacity-50" /><p className="font-medium">Select a date above to view slots</p></div>)}
               </div>

               <div className={clsx("bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 md:p-10 shadow-xl border border-slate-100 dark:border-slate-800 transition-all duration-500", selectedDate && selectedSlot ? "opacity-100 translate-y-0" : "opacity-50 translate-y-4 pointer-events-none grayscale")}>
                   <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-8 flex items-center gap-3"><Sparkles className="w-5 h-5" /> Consultation Details</h2>
                   <form onSubmit={handleBook} className="space-y-8">
                       <div><label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-4 ml-1">Reason for Visit</label><div className="grid grid-cols-2 md:grid-cols-3 gap-3">{[...COMMON_REASONS, "Other"].map(reason => (<button key={reason} type="button" onClick={() => setSelectedReason(reason)} className={clsx("px-4 py-3 rounded-xl border text-sm font-medium transition-all text-left flex items-center justify-between group", selectedReason === reason ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-700 dark:text-emerald-300 shadow-md ring-1 ring-emerald-500/20" : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:border-emerald-300 dark:hover:border-emerald-700")}>{reason}{selectedReason === reason && <div className="w-5 h-5 rounded-full bg-emerald-500 border-emerald-500 flex items-center justify-center"><CheckCircle2 className="w-3.5 h-3.5 text-white" /></div>}</button>))}</div>{selectedReason === 'Other' && (<textarea rows={3} className="w-full mt-4 px-5 py-4 border border-slate-200 dark:border-slate-700 rounded-2xl focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm resize-none bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-white animate-fade-in" placeholder="Please describe your specific symptoms in detail..." value={customReason} onChange={(e) => setCustomReason(e.target.value)} required />)}</div>
                       
                       <div><label className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-2 ml-1">Medical Records (Optional)</label><div className="relative border-2 border-dashed border-slate-200 dark:border-slate-700 rounded-2xl p-6 flex flex-col items-center justify-center text-center hover:border-emerald-500 transition-colors bg-slate-50 dark:bg-slate-900/50"><input type="file" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onChange={handleFileChange} accept=".pdf,.jpg,.jpeg,.png" />{documentName ? (<div className="flex items-center gap-2 text-emerald-600 font-bold"><FileText className="w-5 h-5" />{documentName}</div>) : (<><Upload className="w-8 h-8 text-slate-400 mb-2" /><p className="text-sm text-slate-500">Drag & drop or click to upload</p><p className="text-xs text-slate-400 mt-1">PDF, JPG, PNG (Max 5MB)</p></>)}</div></div>

                       <div className="p-1 rounded-2xl bg-gradient-to-r from-violet-100 to-fuchsia-100 dark:from-violet-900/20 dark:to-fuchsia-900/20"><div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur rounded-xl p-4"><div className="flex justify-between items-center mb-3"><h4 className="font-bold text-violet-700 dark:text-violet-300 text-sm flex items-center gap-2"><Sparkles className="w-4 h-4" /> AI Pre-Screening Summary</h4><button type="button" onClick={handleAiSummarize} disabled={!selectedReason || (selectedReason === 'Other' && !customReason) || isSummarizing} className="text-xs font-bold bg-violet-600 hover:bg-violet-500 text-white px-3 py-1.5 rounded-lg transition-all disabled:opacity-50 flex items-center gap-1">{isSummarizing ? <Loader2 className="w-3 h-3 animate-spin" /> : 'Generate Summary'}</button></div>{aiSummary ? (<p className="text-sm text-slate-700 dark:text-slate-300 italic bg-violet-50 dark:bg-violet-900/10 p-3 rounded-lg border border-violet-100 dark:border-violet-800 animate-fade-in">"{aiSummary}"</p>) : (<p className="text-xs text-slate-400">Use AI to summarize your symptoms for the doctor before the visit. (Optional)</p>)}</div></div>
                       <button type="submit" disabled={isBooking} className="w-full py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-bold text-lg hover:shadow-2xl hover:shadow-emerald-500/20 hover:scale-[1.01] active:scale-[0.99] transition-all flex items-center justify-center gap-3 disabled:opacity-70 disabled:scale-100">{isBooking ? (<><Loader2 className="w-5 h-5 animate-spin" /> Booking...</>) : (<>Confirm Appointment <ChevronRight className="w-5 h-5" /></>)}</button>
                   </form>
               </div>
           </div>
        </div>
      )}
    </div>
  );
};