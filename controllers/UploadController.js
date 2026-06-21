async function uploadImage(req, res) {
    if (!req.file) {
        return res.status(400).json({ error: 'Chua co file anh' });
    }

    return res.status(201).json({
        path: `/uploads/${req.file.filename}`,
        filename: req.file.filename,
    });
}

module.exports = {
    uploadImage,
};
