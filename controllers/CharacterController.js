const CharacterModel = require('../models/CharacterModel');

async function getAll(req, res) {
    const characters = await CharacterModel.getAll(req.query.q || '');
    res.json(characters);
}

async function getById(req, res) {
    const character = await CharacterModel.getById(req.params.id);
    if (!character) return res.status(404).json({ error: 'Khong tim thay nhan vat' });
    return res.json(character);
}

async function create(req, res) {
    const character = await CharacterModel.create(req.body);
    return res.status(201).json(character);
}

async function update(req, res) {
    const changes = await CharacterModel.update(req.params.id, req.body);
    if (!changes) return res.status(404).json({ error: 'Khong tim thay nhan vat' });

    const character = await CharacterModel.getById(req.params.id);
    return res.json(character);
}

async function remove(req, res) {
    const changes = await CharacterModel.delete(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Khong tim thay nhan vat' });
    return res.json({ message: 'Da xoa thanh cong' });
}

module.exports = {
    getAll,
    getById,
    create,
    update,
    delete: remove,
};
