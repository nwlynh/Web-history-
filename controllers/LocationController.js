const LocationModel = require('../models/LocationModel');

async function getAll(req, res) {
    const locations = await LocationModel.getAll(req.query.q || '');
    res.json(locations);
}

async function getById(req, res) {
    const location = await LocationModel.getById(req.params.id);
    if (!location) return res.status(404).json({ error: 'Khong tim thay dia danh' });
    return res.json(location);
}

async function create(req, res) {
    const location = await LocationModel.create(req.body);
    return res.status(201).json(location);
}

async function update(req, res) {
    const changes = await LocationModel.update(req.params.id, req.body);
    if (!changes) return res.status(404).json({ error: 'Khong tim thay dia danh' });

    const location = await LocationModel.getById(req.params.id);
    return res.json(location);
}

async function remove(req, res) {
    const changes = await LocationModel.delete(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Khong tim thay dia danh' });
    return res.json({ message: 'Da xoa thanh cong' });
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    delete: remove,
};
