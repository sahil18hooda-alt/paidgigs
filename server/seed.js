const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Gig = require('./models/Gig');

dotenv.config();

const seedData = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/paidgigs');
        console.log('Connected to MongoDB');

        // Clear existing data
        await User.deleteMany({});
        await Gig.deleteMany({});

        // Create Users
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('password123', salt);

        const users = await User.create([
            {
                name: 'Rahul Sharma',
                email: 'rahul@dtu.ac.in',
                password: hashedPassword,
                branch: 'CSE',
                year: '3rd',
                rating: 4.5,
                completedGigs: 12
            },
            {
                name: 'Priya Singh',
                email: 'priya@dtu.ac.in',
                password: hashedPassword,
                branch: 'IT',
                year: '2nd',
                rating: 4.8,
                completedGigs: 5
            },
            {
                name: 'Amit Kumar',
                email: 'amit@dtu.ac.in',
                password: hashedPassword,
                branch: 'ME',
                year: '4th',
                rating: 4.2,
                completedGigs: 8
            }
        ]);

        console.log('Users created');

        // Create Gigs
        const gigs = await Gig.create([
            {
                title: 'Need help with Data Structures Assignment',
                description: 'I need help solving 5 problems on Linked Lists and Trees. Deadline is this Sunday.',
                price: 500,
                category: 'Assignment',
                deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
                seller: users[0]._id,
                status: 'Open'
            },
            {
                title: 'Engineering Mathematics Notes - Sem 3',
                description: 'Complete handwritten notes for Engineering Mathematics III. Includes all units and solved examples.',
                price: 200,
                category: 'Notes',
                deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                seller: users[1]._id,
                status: 'Open'
            },
            {
                title: 'Physics Lab File - 1st Year',
                description: 'Complete Physics lab file with all experiments and readings. Neat handwriting.',
                price: 300,
                category: 'Project Files',
                deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
                seller: users[2]._id,
                status: 'Open'
            },
            {
                title: 'Tutor for C++ Programming',
                description: 'Looking for someone to teach me C++ basics and OOP concepts. 2 hours session.',
                price: 400,
                category: 'Tutoring',
                deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                seller: users[0]._id,
                status: 'Open'
            }
        ]);

        console.log('Gigs created');

        process.exit();
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedData();
