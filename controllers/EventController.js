const EventModel = require('../models/EventModel');
const EventTypeModel = require('../models/EventTypeModel');

function buildFilters(req) {
    const canManage = req.user && ['admin', 'editor'].includes(req.user.vai_tro);
    const includeDrafts = canManage && req.query.all === '1';
    return {
        q: req.query.q || '',
        loai: req.query.loai || '',
        nam_tu: req.query.nam_tu,
        nam_den: req.query.nam_den,
        publishedOnly: !includeDrafts,
    };
}

async function getAll(req, res) {
    const events = await EventModel.getAll(buildFilters(req));
    res.json(events);
}

async function exportAll(req, res) {
    const events = await EventModel.getAll({ ...buildFilters(req), publishedOnly: false });
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="su-kien-export.json"');
    res.json(events);
}

async function getById(req, res) {
    const canManage = req.user && ['admin', 'editor'].includes(req.user.vai_tro);
    const event = await EventModel.getById(req.params.id, { publishedOnly: !canManage });
    if (!event) return res.status(404).json({ error: 'Khong tim thay su kien' });
    return res.json(event);
}

async function create(req, res) {
    const eventType = await EventTypeModel.getById(req.body.loai);
    if (!eventType) return res.status(400).json({ error: 'Loai su kien khong ton tai' });

    const event = await EventModel.create(req.body);
    return res.status(201).json(event);
}

async function update(req, res) {
    const eventType = await EventTypeModel.getById(req.body.loai);
    if (!eventType) return res.status(400).json({ error: 'Loai su kien khong ton tai' });

    const changes = await EventModel.update(req.params.id, req.body);
    if (!changes) return res.status(404).json({ error: 'Khong tim thay su kien' });

    const event = await EventModel.getById(req.params.id);
    return res.json(event);
}

async function remove(req, res) {
    const changes = await EventModel.delete(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Khong tim thay su kien' });
    return res.json({ message: 'Da xoa thanh cong' });
}

module.exports = {
    getAll,
    exportAll,
    getById,
    create,
    update,
    delete: remove,
};
