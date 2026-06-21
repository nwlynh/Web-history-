const QuizModel = require('../models/QuizModel');

function buildFilters(req) {
    const isAdmin = req.user && req.query.all === '1';
    return {
        chu_de: req.query.chu_de || '',
        publishedOnly: !isAdmin,
    };
}

async function getAll(req, res) {
    const questions = await QuizModel.getAll(buildFilters(req));
    res.json(questions);
}

async function getSets(req, res) {
    const sets = await QuizModel.getSets(req.query.chu_de || 'nha-tran');
    res.json(sets);
}

async function getBySet(req, res) {
    const deSo = Number(req.params.de_so);
    if (!Number.isInteger(deSo) || deSo <= 0) {
        return res.status(400).json({ error: 'De thi khong hop le' });
    }
    const chuDe = req.query.chu_de || 'nha-tran';
    const questions = await QuizModel.getBySet(chuDe, deSo);
    if (!questions.length) return res.status(404).json({ error: 'Khong tim thay de thi' });
    return res.json(questions);
}

async function submit(req, res) {
    const deSo = Number(req.body.de_so);
    const chuDe = req.body.chu_de || 'nha-tran';
    const answers = req.body.answers && typeof req.body.answers === 'object' ? req.body.answers : {};

    if (!Number.isInteger(deSo) || deSo <= 0) {
        return res.status(400).json({ error: 'De thi khong hop le' });
    }

    const result = await QuizModel.submitAnswers({
        userId: req.user.id,
        chuDe,
        deSo,
        answers,
    });
    return res.json(result);
}

async function getHistory(req, res) {
    const history = await QuizModel.getHistory(req.user.id);
    res.json(history);
}

async function getById(req, res) {
    const question = await QuizModel.getById(req.params.id);
    if (!question) return res.status(404).json({ error: 'Khong tim thay cau hoi' });
    return res.json(question);
}

async function create(req, res) {
    const question = await QuizModel.create(req.body);
    return res.status(201).json(question);
}

async function update(req, res) {
    const changes = await QuizModel.update(req.params.id, req.body);
    if (!changes) return res.status(404).json({ error: 'Khong tim thay cau hoi' });

    const question = await QuizModel.getById(req.params.id);
    return res.json(question);
}

async function remove(req, res) {
    const changes = await QuizModel.delete(req.params.id);
    if (!changes) return res.status(404).json({ error: 'Khong tim thay cau hoi' });
    return res.json({ message: 'Da xoa thanh cong' });
}

module.exports = {
    getAll,
    getSets,
    getBySet,
    submit,
    getHistory,
    getById,
    create,
    update,
    delete: remove,
};
