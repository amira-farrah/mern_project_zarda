// eventController.js: everything about the events of the club
// why: a member proposes an event, an admin approves it, then members join or leave it (the N:N relation)
const Event = require('../models/eventModel'); // the events collection
const Workshop = require('../models/workshopModel'); // to check the workshops before deleting an event
const Review = require('../models/reviewModel'); // to check the reviews before deleting an event
// GET /api/events (public): only the approved events, the closest date first
const getEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: 'approved' }) // visitors only see approved events
      .populate('createdBy', 'name') // the name of who proposed it, not only the id
      .sort({ date: 1 }); // 1 = from the closest date to the farthest
    res.status(200).json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// GET /api/events/mine (logged in): my own events, with all the status (pending, approved, rejected)
const getMyEvents = async (req, res) => {
  try {
    const events = await Event.find({ createdBy: req.user._id }).sort({ createdAt: -1 }); // -1 = the newest first
    res.status(200).json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// GET /api/events/pending (ADMIN and SUPER_ADMIN): the events waiting for a decision
const getPendingEvents = async (req, res) => {
  try {
    const events = await Event.find({ status: 'pending' })
      .populate('createdBy', 'name email') // the admin sees who proposed it
      .sort({ createdAt: 1 }); // the oldest first, first come first served
    res.status(200).json(events);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
// GET /api/events/:id (public): one approved event with its participants
const getEventById = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id) // the id comes from the url
      .populate('createdBy', 'name')
      .populate('participants', 'name'); // the names of the members who joined
    if (!event || event.status !== 'approved') { // a pending or rejected event is not public
      return res.status(404).json({ message: 'Event not found' });
    }
    res.status(200).json(event);
  } catch (err) {
    if (err.name === 'CastError') { // the id in the url is not valid for mongo
      return res.status(400).json({ message: 'Invalid event id' });
    }
    res.status(500).json({ message: err.message });
  }
};
// POST /api/events (logged in and not suspended): propose a new event
const createEvent = async (req, res) => {
  try {
    const { title, description, date, location, capacity, image } = req.body; // only these fields, never status or participants
    if (new Date(date) <= new Date()) { // an event in the past makes no sense
      return res.status(400).json({ message: 'Event date must be in the future' });
    }
    const event = await Event.create({
      title, description, date, location, capacity, image,
      createdBy: req.user._id, // the one who proposes it (from protect)
      status: req.user.role === 'MEMBER' ? 'pending' : 'approved' // a member waits for an admin, an admin's event is approved directly
    });
    res.status(201).json(event); // 201 = created
  } catch (err) {
    if (err.name === 'ValidationError') { // a rule of the model is not respected (required, min...)
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: err.message });
  }
};
// PUT /api/events/:id (logged in and not suspended): the owner or an admin edits the event
const updateEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    const isOwner = event.createdBy.toString() === req.user._id.toString(); // I proposed this event (toString to compare 2 ids, like in S4)
    const isAdmin = req.user.role !== 'MEMBER'; // ADMIN or SUPER_ADMIN
    if (!isOwner && !isAdmin) { // ownership: a member edits only his own events
      return res.status(403).json({ message: 'You can only edit your own events' });
    }
    const { title, description, date, location, capacity, image } = req.body; // the fields I can change
    if (date !== undefined && new Date(date) <= new Date()) {
      return res.status(400).json({ message: 'Event date must be in the future' });
    }
    if (capacity !== undefined && capacity < event.participants.length) { // can't remove people who already joined
      return res.status(400).json({ message: 'Capacity can not be less than the ' + event.participants.length + ' participants' });
    }
    event.title = title || event.title; // the new value, or keep the old one (like updateArticle in S4)
    event.description = description || event.description;
    event.date = date || event.date;
    event.location = location || event.location;
    event.capacity = capacity || event.capacity;
    event.image = image || event.image; // the new picture, or keep the old one
    if (!isAdmin) { // a member changed his event, so an admin must check it again
      event.status = 'pending';
    }
    await event.save(); // save() checks the rules of the model again
    res.status(200).json(event);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid event id' });
    }
    res.status(500).json({ message: err.message });
  }
};
// DELETE /api/events/:id (logged in and not suspended): the owner or an admin deletes the event
const deleteEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    const isOwner = event.createdBy.toString() === req.user._id.toString(); // same check as edit
    const isAdmin = req.user.role !== 'MEMBER';
    if (!isOwner && !isAdmin) { // same ownership rule as edit
      return res.status(403).json({ message: 'You can only delete your own events' });
    }
    const workshop = await Workshop.findOne({ event: event._id }); // integrity guard, like in S3
    if (workshop) {
      return res.status(400).json({ message: 'Impossible to delete an event with workshops' });
    }
    const review = await Review.findOne({ event: event._id }); // the reviews would stay without their event
    if (review) {
      return res.status(400).json({ message: 'Impossible to delete an event with reviews' });
    }
    await Event.findByIdAndDelete(req.params.id); // like in the S3 CRUD
    res.status(200).json({ message: 'Event deleted' });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid event id' });
    }
    res.status(500).json({ message: err.message });
  }
};
// PUT /api/events/:id/status (ADMIN and SUPER_ADMIN): approve or reject an event
const changeEventStatus = async (req, res) => {
  try {
    const { status } = req.body; // the decision of the admin
    if (status !== 'approved' && status !== 'rejected') {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }
    const event = await Event.findById(req.params.id);
    if (!event) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (event.status === status) { // nothing to change
      return res.status(400).json({ message: 'Event is already ' + status });
    }
    event.status = status;
    await event.save();
    res.status(200).json({ message: 'Event ' + status, event });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid event id' });
    }
    res.status(500).json({ message: err.message });
  }
};
// POST /api/events/:id/join (logged in and not suspended): I join an approved event if there is a place
const joinEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event || event.status !== 'approved') { // we can only join a public event
      return res.status(404).json({ message: 'Event not found' });
    }
    if (event.date < new Date()) { // the date is passed
      return res.status(400).json({ message: 'This event is already over' });
    }
    const ids = event.participants.map((p) => p.toString()); // the ids as text, so includes can compare them
    if (ids.includes(req.user._id.toString())) {
      return res.status(400).json({ message: 'You already joined this event' });
    }
    if (event.participants.length >= event.capacity) { // no more places
      return res.status(400).json({ message: 'Event is full' });
    }
    event.participants.push(req.user._id); // add me to the list (N:N)
    await event.save();
    res.status(200).json({ message: 'You joined ' + event.title, places: event.participants.length + '/' + event.capacity });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid event id' });
    }
    res.status(500).json({ message: err.message });
  }
};
// POST /api/events/:id/leave (logged in and not suspended): I leave an event I joined
const leaveEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.id);
    if (!event || event.status !== 'approved') {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (event.date < new Date()) { // too late to leave
      return res.status(400).json({ message: 'This event is already over' });
    }
    const me = req.user._id.toString(); // my id as text
    const ids = event.participants.map((p) => p.toString());
    if (!ids.includes(me)) {
      return res.status(400).json({ message: 'You did not join this event' });
    }
    event.participants = event.participants.filter((p) => p.toString() !== me); // keep everybody except me
    await event.save();
    res.status(200).json({ message: 'You left ' + event.title, places: event.participants.length + '/' + event.capacity });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid event id' });
    }
    res.status(500).json({ message: err.message });
  }
};
module.exports = { getEvents, getMyEvents, getPendingEvents, getEventById, createEvent, updateEvent, deleteEvent, changeEventStatus, joinEvent, leaveEvent }; // the 10 functions for the routes