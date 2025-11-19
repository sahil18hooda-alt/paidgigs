import Link from 'next/link';
import { Calendar, User, Tag } from 'lucide-react';

export default function GigCard({ gig }) {
    return (
        <div className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow duration-300">
            <div className="p-5">
                <div className="flex items-center justify-between">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${gig.category === 'Assignment' ? 'bg-green-100 text-green-800' :
                            gig.category === 'Notes' ? 'bg-blue-100 text-blue-800' :
                                gig.category === 'Tutoring' ? 'bg-yellow-100 text-yellow-800' :
                                    'bg-gray-100 text-gray-800'
                        }`}>
                        {gig.category}
                    </span>
                    <span className="text-lg font-bold text-gray-900">₹{gig.price}</span>
                </div>
                <div className="mt-4">
                    <Link href={`/gigs/${gig._id}`} className="block text-lg font-medium text-gray-900 hover:text-blue-600 truncate">
                        {gig.title}
                    </Link>
                    <p className="mt-1 text-sm text-gray-500 line-clamp-2">
                        {gig.description}
                    </p>
                </div>
                <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center">
                        <User className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                        <span>{gig.seller?.name || 'Unknown Seller'}</span>
                    </div>
                    <div className="flex items-center">
                        <Calendar className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                        <span>{new Date(gig.deadline).toLocaleDateString()}</span>
                    </div>
                </div>
            </div>
            <div className="bg-gray-50 px-5 py-3">
                <div className="text-sm">
                    <Link href={`/gigs/${gig._id}`} className="font-medium text-blue-600 hover:text-blue-500">
                        View details
                    </Link>
                </div>
            </div>
        </div>
    );
}
