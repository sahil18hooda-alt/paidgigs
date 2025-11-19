const Message = require('../models/Message');

exports.sendMessage = async (req, res) => {
    try {
        const { receiverId, content, gigId } = req.body;

        const newMessage = new Message({
            sender: req.user.id,
            receiver: receiverId,
            content,
            gig: gigId
        });

        const message = await newMessage.save();

        // Populate sender/receiver info for socket emission if needed
        await message.populate('sender', 'name');
        await message.populate('receiver', 'name');

        res.json(message);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.getMessages = async (req, res) => {
    try {
        const { userId } = req.params;

        // Get messages between current user and specified user
        const messages = await Message.find({
            $or: [
                { sender: req.user.id, receiver: userId },
                { sender: userId, receiver: req.user.id }
            ]
        })
            .sort({ timestamp: 1 })
            .populate('sender', 'name')
            .populate('receiver', 'name');

        res.json(messages);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};

exports.getConversations = async (req, res) => {
    try {
        // Find all messages where current user is sender or receiver
        const messages = await Message.find({
            $or: [{ sender: req.user.id }, { receiver: req.user.id }]
        })
            .sort({ timestamp: -1 })
            .populate('sender', 'name profilePic')
            .populate('receiver', 'name profilePic');

        const conversations = [];
        const seenUsers = new Set();

        messages.forEach(msg => {
            const otherUser = msg.sender._id.toString() === req.user.id ? msg.receiver : msg.sender;
            if (!seenUsers.has(otherUser._id.toString())) {
                seenUsers.add(otherUser._id.toString());
                conversations.push({
                    user: otherUser,
                    lastMessage: msg.content,
                    timestamp: msg.timestamp,
                    gigId: msg.gig
                });
            }
        });

        res.json(conversations);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
};
