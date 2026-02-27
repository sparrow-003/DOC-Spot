import React from 'react';
import { Clock, Users, DollarSign } from 'lucide-react';

export const DoctorHeader = ({ user, doctorDetails, currentTime, queueLength, completedTodayRevenue }) => {
    return (
        <div className="bg-gradient-to-r from-emerald-500 to-teal-500 rounded-2xl p-6 text-white shadow-lg">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold mb-2">Welcome back, Dr. {user.name}!</h1>
                    <p className="text-white/80">
                        {currentTime.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>
                <div className="flex gap-6">
                    <div className="text-center">
                        <div className="flex items-center gap-2 mb-1">
                            <Users className="w-5 h-5" />
                            <span className="text-2xl font-bold">{queueLength}</span>
                        </div>
                        <p className="text-sm text-white/80">In Queue</p>
                    </div>
                    <div className="text-center">
                        <div className="flex items-center gap-2 mb-1">
                            <DollarSign className="w-5 h-5" />
                            <span className="text-2xl font-bold">${completedTodayRevenue}</span>
                        </div>
                        <p className="text-sm text-white/80">Today's Revenue</p>
                    </div>
                </div>
            </div>
        </div>
    );
};
