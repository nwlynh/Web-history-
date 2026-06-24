function isBlank(value) {
    return typeof value !== 'string' || value.trim() === '';
}

function optionalNumber(value) {
    return value === undefined || value === null || value === '' || Number.isFinite(Number(value));
}

function validateId(req, res, next) {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({ error: 'ID khong hop le' });
    }
    req.params.id = id;
    return next();
}

function validateRegister(req, res, next) {
    const body = req.body || {};
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    const hoTen = String(body.ho_ten || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const errors = [];

    if (!/^[a-z0-9._-]{3,40}$/.test(username)) errors.push('username');
    if (password.length < 8 || password.length > 72) errors.push('password');
    if (hoTen.length > 160) errors.push('ho_ten');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('email');

    if (errors.length) {
        return res.status(400).json({
            error: `Dữ liệu đăng ký không hợp lệ: ${errors.join(', ')}`,
            fields: errors,
        });
    }

    req.body = { username, password, ho_ten: hoTen || username, email: email || null };
    return next();
}

function validateLogin(req, res, next) {
    const username = String(req.body?.username || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    if (!username || !password) {
        return res.status(400).json({ error: 'Thiếu tên đăng nhập hoặc mật khẩu' });
    }
    req.body.username = username;
    req.body.password = password;
    return next();
}

function validateUserCreate(req, res, next) {
    const body = req.body || {};
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    const hoTen = String(body.ho_ten || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const vaiTro = String(body.vai_tro || 'user').trim();
    const allowedRoles = new Set(['admin', 'editor', 'user']);
    const errors = [];

    if (!/^[a-z0-9._-]{3,40}$/.test(username)) errors.push('username');
    if (password.length < 8 || password.length > 72) errors.push('password');
    if (hoTen.length > 160) errors.push('ho_ten');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('email');
    if (!allowedRoles.has(vaiTro)) errors.push('vai_tro');

    if (errors.length) {
        return res.status(400).json({
            error: `Dữ liệu tài khoản không hợp lệ: ${errors.join(', ')}`,
            fields: errors,
        });
    }

    req.body = { username, password, ho_ten: hoTen || username, email: email || null, vai_tro: vaiTro };
    return next();
}

function validateUserUpdate(req, res, next) {
    const body = req.body || {};
    const allowedRoles = new Set(['admin', 'editor', 'user']);
    const allowedStatus = new Set(['active', 'locked']);
    const errors = [];

    const hoTen = body.ho_ten !== undefined ? String(body.ho_ten).trim() : undefined;
    const email = body.email !== undefined ? String(body.email).trim().toLowerCase() : undefined;
    const vaiTro = body.vai_tro !== undefined ? String(body.vai_tro).trim() : undefined;
    const trangThai = body.trang_thai !== undefined ? String(body.trang_thai).trim() : undefined;
    const password = body.password ? String(body.password) : undefined;

    if (hoTen !== undefined && hoTen.length > 160) errors.push('ho_ten');
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.push('email');
    if (vaiTro !== undefined && !allowedRoles.has(vaiTro)) errors.push('vai_tro');
    if (trangThai !== undefined && !allowedStatus.has(trangThai)) errors.push('trang_thai');
    if (password !== undefined && (password.length < 8 || password.length > 72)) errors.push('password');

    if (errors.length) {
        return res.status(400).json({
            error: `Dữ liệu tài khoản không hợp lệ: ${errors.join(', ')}`,
            fields: errors,
        });
    }

    req.body = { ho_ten: hoTen, email, vai_tro: vaiTro, trang_thai: trangThai, password };
    return next();
}

function validateEvent(req, res, next) {
    const body = req.body || {};
    const errors = [];
    const startYear = Number(body.nam_bat_dau);

    if (!Number.isInteger(startYear)) errors.push('nam_bat_dau');
    if (!optionalNumber(body.nam_ket_thuc)) errors.push('nam_ket_thuc');
    if (isBlank(body.loai)) errors.push('loai');
    if (isBlank(body.ten)) errors.push('ten');
    if (isBlank(body.mo_ta)) errors.push('mo_ta');
    if (!optionalNumber(body.lat)) errors.push('lat');
    if (!optionalNumber(body.lng)) errors.push('lng');
    if (!optionalNumber(body.parent_id)) errors.push('parent_id');
    if (body.tags !== undefined && !Array.isArray(body.tags)) errors.push('tags');
    if (body.nv !== undefined && !Array.isArray(body.nv)) errors.push('nv');
    if (body.subbattles !== undefined && !Array.isArray(body.subbattles)) errors.push('subbattles');
    if (body.trang_thai !== undefined && !['ban-nhap', 'da-xuat-ban'].includes(body.trang_thai)) {
        errors.push('trang_thai');
    }

    if (errors.length) {
        return res.status(400).json({ error: `Du lieu khong hop le: ${errors.join(', ')}` });
    }

    req.body.nam_bat_dau = startYear;
    req.body.nam_ket_thuc = optionalNumber(body.nam_ket_thuc) && body.nam_ket_thuc !== ''
        ? Number(body.nam_ket_thuc)
        : null;
    req.body.loai = body.loai.trim();
    req.body.ten = body.ten.trim();
    req.body.mo_ta = body.mo_ta.trim();
    req.body.lat = body.lat === undefined || body.lat === null || body.lat === '' ? null : Number(body.lat);
    req.body.lng = body.lng === undefined || body.lng === null || body.lng === '' ? null : Number(body.lng);
    req.body.parent_id = body.parent_id === undefined || body.parent_id === null || body.parent_id === ''
        ? null
        : Number(body.parent_id);

    return next();
}

function validateCharacter(req, res, next) {
    const body = req.body || {};
    const errors = [];

    if (isBlank(body.ten)) errors.push('ten');
    if (!optionalNumber(body.nam_sinh)) errors.push('nam_sinh');
    if (!optionalNumber(body.nam_mat)) errors.push('nam_mat');
    if (!optionalNumber(body.lat)) errors.push('lat');
    if (!optionalNumber(body.lng)) errors.push('lng');

    if (errors.length) {
        return res.status(400).json({ error: `Du lieu khong hop le: ${errors.join(', ')}` });
    }

    req.body.ten = body.ten.trim();
    req.body.nam_sinh = body.nam_sinh === undefined || body.nam_sinh === null || body.nam_sinh === ''
        ? null
        : Number(body.nam_sinh);
    req.body.nam_mat = body.nam_mat === undefined || body.nam_mat === null || body.nam_mat === ''
        ? null
        : Number(body.nam_mat);
    req.body.lat = body.lat === undefined || body.lat === null || body.lat === '' ? null : Number(body.lat);
    req.body.lng = body.lng === undefined || body.lng === null || body.lng === '' ? null : Number(body.lng);

    return next();
}

function validateLocation(req, res, next) {
    const body = req.body || {};
    const errors = [];

    if (isBlank(body.ten)) errors.push('ten');
    if (!Number.isFinite(Number(body.lat))) errors.push('lat');
    if (!Number.isFinite(Number(body.lng))) errors.push('lng');

    if (errors.length) {
        return res.status(400).json({ error: `Du lieu khong hop le: ${errors.join(', ')}` });
    }

    req.body.ten = body.ten.trim();
    req.body.lat = Number(body.lat);
    req.body.lng = Number(body.lng);

    return next();
}

function validateEventType(req, res, next) {
    const body = req.body || {};
    const errors = [];

    if (isBlank(body.id)) errors.push('id');
    if (isBlank(body.ten)) errors.push('ten');

    if (errors.length) {
        return res.status(400).json({ error: `Du lieu khong hop le: ${errors.join(', ')}` });
    }

    req.body.id = body.id.trim();
    req.body.ten = body.ten.trim();

    return next();
}

function validateSubEvent(req, res, next) {
    const body = req.body || {};
    const errors = [];
    const eventId = Number(body.sk_id);

    if (!Number.isInteger(eventId) || eventId <= 0) errors.push('sk_id');
    if (isBlank(body.tieu_de) && isBlank(body.title)) errors.push('tieu_de');
    if (!optionalNumber(body.thu_tu)) errors.push('thu_tu');

    if (errors.length) {
        return res.status(400).json({ error: `Du lieu khong hop le: ${errors.join(', ')}` });
    }

    req.body.sk_id = eventId;
    req.body.thu_tu = body.thu_tu === undefined || body.thu_tu === null || body.thu_tu === ''
        ? 0
        : Number(body.thu_tu);

    return next();
}

function validateFeedback(req, res, next) {
    const body = req.body || {};
    const errors = [];
    const allowedTypes = new Set(['gop-y', 'bao-loi', 'bo-sung']);

    if (isBlank(body.noi_dung)) errors.push('noi_dung');
    if (body.loai !== undefined && !allowedTypes.has(body.loai)) errors.push('loai');
    if (body.sk_id !== undefined && body.sk_id !== null && body.sk_id !== '') {
        const eventId = Number(body.sk_id);
        if (!Number.isInteger(eventId) || eventId <= 0) errors.push('sk_id');
        else req.body.sk_id = eventId;
    } else {
        req.body.sk_id = null;
    }

    if (errors.length) {
        return res.status(400).json({ error: `Du lieu khong hop le: ${errors.join(', ')}` });
    }

    req.body.ten = typeof body.ten === 'string' ? body.ten.trim() : '';
    req.body.email = typeof body.email === 'string' ? body.email.trim() : '';
    req.body.loai = allowedTypes.has(body.loai) ? body.loai : 'gop-y';
    req.body.noi_dung = body.noi_dung.trim();

    return next();
}

function validateFeedbackStatus(req, res, next) {
    const allowedStatuses = new Set(['moi', 'dang-xu-ly', 'da-xu-ly']);
    if (!allowedStatuses.has(req.body?.trang_thai)) {
        return res.status(400).json({ error: 'Trang thai gop y khong hop le' });
    }
    return next();
}

function validateQuiz(req, res, next) {
    const body = req.body || {};
    const errors = [];
    const allowedAnswers = new Set(['A', 'B', 'C', 'D']);
    const allowedDifficulty = new Set(['de', 'trung-binh', 'kho']);

    if (isBlank(body.cau_hoi)) errors.push('cau_hoi');
    if (isBlank(body.dap_an_a)) errors.push('dap_an_a');
    if (isBlank(body.dap_an_b)) errors.push('dap_an_b');
    if (isBlank(body.dap_an_c)) errors.push('dap_an_c');
    if (isBlank(body.dap_an_d)) errors.push('dap_an_d');
    if (!allowedAnswers.has(body.dap_an_dung)) errors.push('dap_an_dung');
    if (body.do_kho !== undefined && !allowedDifficulty.has(body.do_kho)) errors.push('do_kho');
    if (!optionalNumber(body.sk_id)) errors.push('sk_id');
    if (body.trang_thai !== undefined && !['ban-nhap', 'da-xuat-ban'].includes(body.trang_thai)) {
        errors.push('trang_thai');
    }

    if (errors.length) {
        return res.status(400).json({ error: `Du lieu khong hop le: ${errors.join(', ')}` });
    }

    req.body.chu_de = isBlank(body.chu_de) ? 'nha-tran' : body.chu_de.trim();
    req.body.cau_hoi = body.cau_hoi.trim();
    req.body.dap_an_a = body.dap_an_a.trim();
    req.body.dap_an_b = body.dap_an_b.trim();
    req.body.dap_an_c = body.dap_an_c.trim();
    req.body.dap_an_d = body.dap_an_d.trim();
    req.body.giai_thich = typeof body.giai_thich === 'string' ? body.giai_thich.trim() : '';
    req.body.sk_id = body.sk_id === undefined || body.sk_id === null || body.sk_id === ''
        ? null
        : Number(body.sk_id);

    return next();
}

module.exports = {
    validateId,
    validateRegister,
    validateLogin,
    validateUserCreate,
    validateUserUpdate,
    validateEvent,
    validateCharacter,
    validateLocation,
    validateEventType,
    validateSubEvent,
    validateFeedback,
    validateFeedbackStatus,
    validateQuiz,
};
