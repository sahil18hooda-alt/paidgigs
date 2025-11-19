"use client";

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useAuth } from '../../../context/AuthContext';
import { Calendar, User, Tag, Clock, MessageCircle } from 'lucide-react';

export default function GigDetail() {
    const { id } = useParams();
    const [gig, setGig] = useState(null);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const router = useRouter();

    useEffect(() => {
        fetchGig();
    }, [id]);

    const fetchGig = async () => {
        try {
            const res = await fetch(`/api/gigs/${id}`);
            if (res.ok) {
                const data = await res.json();
                setGig(data);
            }
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const handleContactSeller = async () => {
        if (!user) {
            router.push('/login');
            return;
        }

        // Create initial message or navigate to chat
        // For now, we'll just navigate to messages with the seller ID
        // In a real app, we might want to pass the gig ID too contextually
        router.push(`/messages?userId=${gig.seller._id}`);
    };

    if (loading) return <div className="p-8 text-center">Loading...</div>;
    if (!gig) return <div className="p-8 text-center">Gig not found</div>;

    return (
        <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                <div className="px-4 py-5 sm:px-6 flex justify-between items-start">
                    <div>
                        <h3 className="text-2xl leading-6 font-bold text-gray-900">
                            {gig.title}
                        </h3>
                        <p className="mt-1 max-w-2xl text-sm text-gray-500">
                            Posted on {new Date(gig.createdAt).toLocaleDateString()}
                        </p>
                    </div>
                    <span className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${gig.status === 'Open' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                        }`}>
                        {gig.status}
                    </span>
                </div>
                <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
                    <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500 flex items-center">
                                <User className="w-4 h-4 mr-2" /> Seller
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900 font-semibold">
                                {gig.seller.name} ({gig.seller.year} Year, {gig.seller.branch})
                            </dd>
                        </div>
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500 flex items-center">
                                <Tag className="w-4 h-4 mr-2" /> Category
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">
                                {gig.category}
                            </dd>
                        </div>
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500 flex items-center">
                                <Clock className="w-4 h-4 mr-2" /> Deadline
                            </dt>
                            <dd className="mt-1 text-sm text-gray-900">
                                {new Date(gig.deadline).toLocaleDateString()}
                            </dd>
                        </div>
                        <div className="sm:col-span-1">
                            <dt className="text-sm font-medium text-gray-500">Price</dt>
                            <dd className="mt-1 text-2xl font-bold text-blue-600">
                                ₹{gig.price}
                            </dd>
                        </div>
                        <div className="sm:col-span-2">
                            <dt className="text-sm font-medium text-gray-500">Description</dt>
                            <dd className="mt-1 text-sm text-gray-900 whitespace-pre-wrap">
                                {gig.description}
                            </dd>
                        </div>
                    </dl>
                </div>
                <div className="bg-gray-50 px-4 py-4 sm:px-6 flex justify-end">
                    {user && user._id === gig.seller._id ? (
                        <button className="bg-red-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-red-700">
                            Delete Gig
                        </button>
                    ) : (
                        <button
                            onClick={handleContactSeller}
                            className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 flex items-center"
                        >
                            <MessageCircle className="w-4 h-4 mr-2" />
                            Contact Seller
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
