"use client";

import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import GigCard from '../../components/GigCard';

export default function Dashboard() {
    const { user } = useAuth();
    const [myGigs, setMyGigs] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            fetchMyGigs();
        }
    }, [user]);

    const fetchMyGigs = async () => {
        try {
            const res = await fetch('/api/gigs');
            const data = await res.json();
            // Filter client-side for now, ideally backend should support filtering by seller
            const userGigs = data.filter(gig => gig.seller._id === user._id);
            setMyGigs(userGigs);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    if (!user) return null;

    return (
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <div className="bg-white shadow overflow-hidden sm:rounded-lg mb-8">
                <div className="px-4 py-5 sm:px-6">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                        User Profile
                    </h3>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:p-0">
                    <dl className="sm:divide-y sm:divide-gray-200">
                        <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Full name</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{user.name}</dd>
                        </div>
                        <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Email address</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{user.email}</dd>
                        </div>
                        <div className="py-4 sm:py-5 sm:grid sm:grid-cols-3 sm:gap-4 sm:px-6">
                            <dt className="text-sm font-medium text-gray-500">Branch & Year</dt>
                            <dd className="mt-1 text-sm text-gray-900 sm:mt-0 sm:col-span-2">{user.branch}, {user.year} Year</dd>
                        </div>
                    </dl>
                </div>
            </div>

            <h2 className="text-2xl font-bold text-gray-900 mb-6">My Posted Gigs</h2>
            {loading ? (
                <div className="text-center">Loading...</div>
            ) : myGigs.length > 0 ? (
                <div className="grid gap-5 max-w-lg mx-auto lg:grid-cols-3 lg:max-w-none">
                    {myGigs.map((gig) => (
                        <GigCard key={gig._id} gig={gig} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                    <p className="text-gray-500">You haven't posted any gigs yet.</p>
                </div>
            )}
        </div>
    );
}
