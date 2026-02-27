import React, { useState, useEffect } from 'react';
import { Phone, PhoneOff, Video } from 'lucide-react';

export const IncomingCallOverlay = ({ currentUser }) => {
    const [incomingCall, setIncomingCall] = useState(null);

    // Simulated incoming call detection
    useEffect(() => {
        // In a real app, this would listen to WebSocket events
        // For now, it's just a placeholder component
    }, []);

    const handleAccept = () => {
        // Handle call acceptance
        console.log('Call accepted');
        setIncomingCall(null);
    };

    const handleReject = () => {
        // Handle call rejection
        console.log('Call rejected');
        setIncomingCall(null);
    };

    if (!incomingCall) return null;

    return (
        <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-md w-full shadow-2xl animate-scale-in">
                <div className="text-center">
                    {/* Caller Avatar */}
                    <div className="relative inline-block mb-6">
                        <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-emerald-500 animate-pulse-slow">
                            <img
                                src={incomingCall.callerAvatar || '/default-avatar.png'}
                                alt={incomingCall.callerName}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div className="absolute -bottom-2 -right-2 bg-emerald-500 p-2 rounded-full">
                            {incomingCall.isVideo ? (
                                <Video className="w-5 h-5 text-white" />
                            ) : (
                                <Phone className="w-5 h-5 text-white" />
                            )}
                        </div>
                    </div>

                    {/* Caller Info */}
                    <h3 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
                        {incomingCall.callerName}
                    </h3>
                    <p className="text-slate-500 dark:text-slate-400 mb-8">
                        Incoming {incomingCall.isVideo ? 'Video' : 'Voice'} Call
                    </p>

                    {/* Action Buttons */}
                    <div className="flex gap-4 justify-center">
                        <button
                            onClick={handleReject}
                            className="bg-red-500 hover:bg-red-600 text-white p-4 rounded-full transition-colors shadow-lg"
                        >
                            <PhoneOff className="w-6 h-6" />
                        </button>
                        <button
                            onClick={handleAccept}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white p-4 rounded-full transition-colors shadow-lg animate-pulse"
                        >
                            <Phone className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
