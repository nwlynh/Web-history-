const EventTypeModel = require('../models/EventTypeModel');

async function getAll(req, res) {
    const eventTypes = await EventTypeModel.getAll();
    res.json(eventTypes);
}

async function getById(req, res) {
    const eventType = await EventTypeModel.getById(req.params.id);
    if (!eventType) return res.status(404).json({ error: 'Khong tim thay loai su kien' });
    return res.json(eventType);
}

async function create(req, res) {
    const eventType = await EventTypeModel.create(req.body);
    return res.status(201).json(eventType);
}

async function update(req, res) {
    const changes = await EventTypeModel.update(req.params.id, req.body);
    if (!changes) return res.status(404).json({ error: 'Khong tim thay loai su kien' });

    const eventType = await EventTypeModel.getById(req.params.id);
    return res.json(eventType);
}

async function remove(req, res) {
    const changes = await EventTypeModel.delete(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Khong tim thay loai su kien' });
    return res.json({ message: 'Da xoa thanh cong' });
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    delete: remove,
};
