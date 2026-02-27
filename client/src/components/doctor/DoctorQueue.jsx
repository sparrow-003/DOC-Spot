import React from 'react';
import { Clock, User, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { AppointmentStatus } from '../../constants';

export const DoctorQueue = ({ pendingRequests, queue, onStatusChange, processingId }) => {
    return (
        <div className="xl:col-span-4 space-y-6">
            {/* Pending Requests */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                    Pending Requests ({pendingRequests.length})
                </h3>
                <div className="space-y-3 max-h-[400px] overflow-y-auto">
                    {pendingRequests.length === 0 ? (
                        <p className="text-center text-slate-500 py-8">No pending requests</p>
                    ) : (
                        pendingRequests.map((apt) => (
                            <div
                                key={apt.id}
                                className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700"
                            >
                                <div className="flex items-start justify-between mb-3">
                                    <div>
                                        <h4 className="font-semibold text-slate-900 dark:text-white">{apt.patientName}</h4>
                                        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mt-1">
                                            <Calendar className="w-3 h-3" />
                                            <span>{apt.date}</span>
                                            <Clock className="w-3 h-3 ml-2" />
                                            <span>{apt.time}</span>
                                        </div>
                                    </div>
                                </div>
                                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">{apt.reason}</p>
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => onStatusChange(apt.id, AppointmentStatus.ACCEPTED)}
                                        disabled={processingId === apt.id}
                                        className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
                                    >
                                        <CheckCircle className="w-4 h-4" />
                                        Accept
                                    </button>
                                    <button
                                        onClick={() => onStatusChange(apt.id, AppointmentStatus.REJECTED)}
                                        disabled={processingId === apt.id}
                                        className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-1"
                                    >
                                        <XCircle className="w-4 h-4" />
                                        Reject
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Queue */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">
                    Queue ({queue.length})
                </h3>
                <div className="space-y-3 max-h-[400px] overflow-y-auto">
                    {queue.length === 0 ? (
                        <p className="text-center text-slate-500 py-8">No patients in queue</p>
                    ) : (
                        queue.map((apt, index) => (
                            <div
                                key={apt.id}
                                className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl border border-slate-200 dark:border-slate-700"
                            >
                                <div className="flex items-start justify-between mb-2">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 bg-emerald-500 text-white rounded-full flex items-center justify-center font-bold text-sm">
                                            {index + 1}
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-slate-900 dark:text-white">{apt.patientName}</h4>
                                            <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 mt-1">
                                                <Clock className="w-3 h-3" />
                                                <span>{apt.time}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                                <button
                                    onClick={() => onStatusChange(apt.id, AppointmentStatus.IN_PROGRESS)}
                                    disabled={processingId === apt.id}
                                    className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-2 rounded-lg text-sm font-semibold transition-colors disabled:opacity-50 mt-2"
                                >
                                    {processingId === apt.id ? 'Starting...' : 'Start Consultation'}
                                </button>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};
