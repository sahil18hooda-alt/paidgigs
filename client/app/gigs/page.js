"use client";

import { useState, useEffect } from 'react';
import GigCard from '../../components/GigCard';
import { Search } from 'lucide-react';

export default function AllGigs() {
    const [gigs, setGigs] = useState([]);
    const [filteredGigs, setFilteredGigs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('All');

    useEffect(() => {
        fetchGigs();
    }, []);

    useEffect(() => {
        filterGigs();
    }, [searchTerm, categoryFilter, gigs]);

    const fetchGigs = async () => {
        try {
            const res = await fetch('/api/gigs');
            const data = await res.json();
            setGigs(data);
            setFilteredGigs(data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    const filterGigs = () => {
        let result = gigs;

        if (categoryFilter !== 'All') {
            result = result.filter(gig => gig.category === categoryFilter);
        }

        if (searchTerm) {
            result = result.filter(gig =>
                gig.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                gig.description.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        setFilteredGigs(result);
    };

    return (
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-4 md:mb-0">Browse Gigs</h1>

                <div className="flex flex-col md:flex-row space-y-4 md:space-y-0 md:space-x-4">
                    <div className="relative rounded-md shadow-sm">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search className="h-5 w-5 text-gray-400" />
                        </div>
                        <input
                            type="text"
                            className="focus:ring-blue-500 focus:border-blue-500 block w-full pl-10 sm:text-sm border-gray-300 rounded-md py-2"
                            placeholder="Search gigs..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>

                    <select
                        className="block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                        value={categoryFilter}
                        onChange={(e) => setCategoryFilter(e.target.value)}
                    >
                        <option value="All">All Categories</option>
                        <option value="Assignment">Assignment</option>
                        <option value="Notes">Notes</option>
                        <option value="Project Files">Project Files</option>
                        <option value="Tutoring">Tutoring</option>
                        <option value="Other">Other</option>
                    </select>
                </div>
            </div>

            {loading ? (
                <div className="grid gap-5 max-w-lg mx-auto lg:grid-cols-3 lg:max-w-none">
                    {[1, 2, 3, 4, 5, 6].map((i) => (
                        <div key={i} className="animate-pulse bg-gray-200 h-64 rounded-lg"></div>
                    ))}
                </div>
            ) : filteredGigs.length > 0 ? (
                <div className="grid gap-5 max-w-lg mx-auto lg:grid-cols-3 lg:max-w-none">
                    {filteredGigs.map((gig) => (
                        <GigCard key={gig._id} gig={gig} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-12">
                    <p className="text-gray-500 text-lg">No gigs found matching your criteria.</p>
                </div>
            )}
        </div>
    );
}
