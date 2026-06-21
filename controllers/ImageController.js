const EventModel = require('../models/EventModel');
const ImageModel = require('../models/ImageModel');

async function getAll(req, res) {
    const eventId = req.query.sk_id || req.query.eventId || null;
    const images = await ImageModel.getAll(eventId);
    return res.json(images);
}

async function create(req, res) {
    const event = await EventModel.getById(req.body.sk_id);
    if (!event) return res.status(404).json({ error: 'Không tìm thấy sự kiện' });
    const image = await ImageModel.create(req.body);
    return res.status(201).json(image);
}

async function update(req, res) {
    const event = await EventModel.getById(req.body.sk_id);
    if (!event) return res.status(404).json({ error: 'Không tìm thấy sự kiện' });
    const changes = await ImageModel.update(req.params.id, req.body);
    if (!changes) return res.status(404).json({ error: 'Không tìm thấy hình ảnh' });
    return res.json(await ImageModel.getById(req.params.id));
}

async function remove(req, res) {
    const changes = await ImageModel.delete(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Không tìm thấy hình ảnh' });
    return res.json({ message: 'Đã xóa hình ảnh' });
}

module.exports = { getAll, create, update, delete: remove };
