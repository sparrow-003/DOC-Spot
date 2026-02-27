import React from 'react';
import { X, Play, Pause, Download } from 'lucide-react';

export const PlaybackModal = ({ recording, onClose }) => {
    if (!recording) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-2xl w-full shadow-2xl">
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white">Call Recording</h3>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full transition-colors"
                    >
                        <X className="w-6 h-6" />
                    </button>
                </div>

                <div className="space-y-4">
                    <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Participants</p>
                        <p className="font-semibold text-slate-900 dark:text-white">
                            {recording.callerName} ↔ {recording.receiverName}
                        </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                            <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Date</p>
                            <p className="font-semibold text-slate-900 dark:text-white">
                                {new Date(recording.timestamp).toLocaleDateString()}
                            </p>
                        </div>
                        <div className="p-4 bg-slate-50 dark:bg-slate-800 rounded-xl">
                            <p className="text-sm text-slate-600 dark:text-slate-400 mb-1">Duration</p>
                            <p className="font-semibold text-slate-900 dark:text-white">
                                {Math.floor(recording.duration / 60)}:{(recording.duration % 60).toString().padStart(2, '0')}
                            </p>
                        </div>
                    </div>

                    <div className="p-6 bg-slate-50 dark:bg-slate-800 rounded-xl text-center">
                        <Play className="w-12 h-12 text-emerald-500 mx-auto mb-4" />
                        <p className="text-slate-600 dark:text-slate-400 mb-4">
                            Recording playback feature coming soon
                        </p>
                        <button className="bg-emerald-500 hover:bg-emerald-600 text-white px-6 py-2 rounded-full font-semibold transition-colors flex items-center gap-2 mx-auto">
                            <Download className="w-4 h-4" />
                            Download Recording
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
