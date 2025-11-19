const Gig = require('../models/Gig');

exports.createGig = async (req, res) => {
    try {
        const { title, description, price, category, deadline } = req.body;

        const newGig = new Gig({
            title,
            description,
            price,
            category,
            deadline,
            seller: req.user.id
        });

        const gig = await newGig.save();
        res.json(gig);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.getAllGigs = async (req, res) => {
    try {
        const gigs = await Gig.find().sort({ createdAt: -1 }).populate('seller', 'name rating');
        res.json(gigs);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.getGigById = async (req, res) => {
    try {
        const gig = await Gig.findById(req.params.id).populate('seller', 'name rating branch year');
        if (!gig) {
            return res.status(404).json({ message: 'Gig not found' });
        }
        res.json(gig);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Gig not found' });
        }
        res.status(500).send('Server error');
    }
};

exports.deleteGig = async (req, res) => {
    try {
        const gig = await Gig.findById(req.params.id);

        if (!gig) {
            return res.status(404).json({ message: 'Gig not found' });
        }

        // Check user
        if (gig.seller.toString() !== req.user.id) {
            return res.status(401).json({ message: 'User not authorized' });
        }

        await gig.deleteOne();
        res.json({ message: 'Gig removed' });
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') {
            return res.status(404).json({ message: 'Gig not found' });
        }
        res.status(500).send('Server error');
    }
};
