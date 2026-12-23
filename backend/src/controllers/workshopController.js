// workshopController.js: the workshops of an event (1:N, one event has many workshops)
// why: an event can have small sessions inside it, only the owner of the event or an admin can manage them
const Workshop = require('../models/workshopModel'); // the workshops collection
const Event = require('../models/eventModel'); // to check the event of a workshop
// small helper: true if this user can manage the workshops of this event
const canManage = (event, user) => {
  return event.createdBy.toString() === user._id.toString() || user.role !== 'MEMBER'; // the owner of the event or an admin (toString like in S4)
};
// GET /api/workshops/event/:eventId (public): the workshops of one approved event
const getWorkshopsByEvent = async (req, res) => {
  try {
    const event = await Event.findById(req.params.eventId); // the event id comes from the url
    if (!event || event.status !== 'approved') { // a pending event is not public, so its workshops too
      return res.status(404).json({ message: 'Event not found' });
    }
    const workshops = await Workshop.find({ event: event._id }).sort({ date: 1 }); // the first workshop of the day first
    res.status(200).json(workshops);
  } catch (err) {
    if (err.name === 'CastError') { // the id in the url is not valid for mongo
      return res.status(400).json({ message: 'Invalid event id' });
    }
    res.status(500).json({ message: err.message });
  }
};
// POST /api/workshops (logged in and not suspended): add a workshop to an event
const createWorkshop = async (req, res) => {
  try {
    const { event, title, date, capacity } = req.body; // event = the id of the event
    if (!event) { // without the event id I can't check anything
      return res.status(400).json({ message: 'Event is required' });
    }
    const found = await Event.findById(event); // the event must exist
    if (!found) {
      return res.status(404).json({ message: 'Event not found' });
    }
    if (!canManage(found, req.user)) { // ownership, like the events
      return res.status(403).json({ message: 'Only the owner of the event or an admin can manage its workshops' });
    }
    if (new Date(date) <= new Date()) { // a workshop in the past makes no sense
      return res.status(400).json({ message: 'Workshop date must be in the future' });
    }
    const workshop = await Workshop.create({ event, title, date, capacity }); // the model checks required and min
    res.status(201).json(workshop); // 201 = created
  } catch (err) {
    if (err.name === 'ValidationError') { // a rule of the model is not respected
      return res.status(400).json({ message: err.message });
    }
    if (err.name === 'CastError') { // the event id in the body is not valid
      return res.status(400).json({ message: 'Invalid event id' });
    }
    res.status(500).json({ message: err.message });
  }
};
// PUT /api/workshops/:id (logged in and not suspended): change a workshop
const updateWorkshop = async (req, res) => {
  try {
    const workshop = await Workshop.findById(req.params.id).populate('event'); // populate gives the whole event, so I can see its owner
    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }
    if (!canManage(workshop.event, req.user)) {
      return res.status(403).json({ message: 'Only the owner of the event or an admin can manage its workshops' });
    }
    const { title, date, capacity } = req.body; // the event of a workshop never changes
    if (date !== undefined && new Date(date) <= new Date()) {
      return res.status(400).json({ message: 'Workshop date must be in the future' });
    }
    workshop.title = title || workshop.title; // the new value, or keep the old one (like updateArticle in S4)
    workshop.date = date || workshop.date;
    workshop.capacity = capacity || workshop.capacity;
    await workshop.save(); // save() checks the rules of the model again
    res.status(200).json(workshop);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ message: err.message });
    }
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid workshop id' });
    }
    res.status(500).json({ message: err.message });
  }
};
// DELETE /api/workshops/:id (logged in and not suspended): delete a workshop
const deleteWorkshop = async (req, res) => {
  try {
    const workshop = await Workshop.findById(req.params.id).populate('event'); // same as update, to know the owner
    if (!workshop) {
      return res.status(404).json({ message: 'Workshop not found' });
    }
    if (!canManage(workshop.event, req.user)) {
      return res.status(403).json({ message: 'Only the owner of the event or an admin can manage its workshops' });
    }
    await Workshop.findByIdAndDelete(req.params.id); // like in the S3 CRUD
    res.status(200).json({ message: 'Workshop deleted' });
  } catch (err) {
    if (err.name === 'CastError') {
      return res.status(400).json({ message: 'Invalid workshop id' });
    }
    res.status(500).json({ message: err.message });
  }
};
module.exports = { getWorkshopsByEvent, createWorkshop, updateWorkshop, deleteWorkshop }; // the 4 functions for the routes