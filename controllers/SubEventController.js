const EventModel = require('../models/EventModel');
const SubEventModel = require('../models/SubEventModel');

async function getAll(req, res) {
    const subEvents = await SubEventModel.getAll(req.query.sk_id || req.query.eventId || null);
    res.json(subEvents);
}

async function getById(req, res) {
    const subEvent = await SubEventModel.getById(req.params.id);
    if (!subEvent) return res.status(404).json({ error: 'Khong tim thay dien bien su kien' });
    return res.json(subEvent);
}

async function create(req, res) {
    const event = await EventModel.getById(req.body.sk_id);
    if (!event) return res.status(404).json({ error: 'Khong tim thay su kien' });

    const subEvent = await SubEventModel.create(req.body);
    return res.status(201).json(subEvent);
}

async function update(req, res) {
    const event = await EventModel.getById(req.body.sk_id);
    if (!event) return res.status(404).json({ error: 'Khong tim thay su kien' });

    const changes = await SubEventModel.update(req.params.id, req.body);
    if (!changes) return res.status(404).json({ error: 'Khong tim thay dien bien su kien' });

    const subEvent = await SubEventModel.getById(req.params.id);
    return res.json(subEvent);
}

async function remove(req, res) {
    const changes = await SubEventModel.delete(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Khong tim thay dien bien su kien' });
    return res.json({ message: 'Da xoa thanh cong' });
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    delete: remove,
};
