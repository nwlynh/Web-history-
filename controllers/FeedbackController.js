const FeedbackModel = require('../models/FeedbackModel');

async function getAll(req, res) {
    const feedback = await FeedbackModel.getAll();
    return res.json(feedback);
}

async function create(req, res) {
    const feedback = await FeedbackModel.create({
        ...req.body,
        user_id: req.user.id,
        ten: req.user.ho_ten || req.user.username,
        email: req.user.email || '',
    });
    return res.status(201).json(feedback);
}

async function updateStatus(req, res) {
    const changes = await FeedbackModel.updateStatus(req.params.id, req.body.trang_thai);
    if (!changes) return res.status(404).json({ error: 'Khong tim thay gop y' });

    const feedback = await FeedbackModel.getById(req.params.id);
    return res.json(feedback);
}

async function remove(req, res) {
    const changes = await FeedbackModel.delete(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Khong tim thay gop y' });
    return res.json({ message: 'Da xoa thanh cong' });
}

module.exports = {
    getAll,
    create,
    updateStatus,
    delete: remove,
};
