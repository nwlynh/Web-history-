function errorHandler(err, req, res, next) {
    if (res.headersSent) return next(err);

    console.error(err);
    if (err.code === 'ER_DUP_ENTRY') {
        return res.status(409).json({ error: 'Dữ liệu đã tồn tại' });
    }
    if (['ER_ROW_IS_REFERENCED_2', 'ER_NO_REFERENCED_ROW_2'].includes(err.code)) {
        return res.status(409).json({ error: 'Không thể thay đổi dữ liệu đang được liên kết' });
    }
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'JSON không hợp lệ' });
    }
    return res.status(err.status || 500).json({
        error: err.status && err.status < 500 ? err.message : 'Lỗi server',
    });
}

module.exports = errorHandler;
