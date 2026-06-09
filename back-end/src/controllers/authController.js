const staffService = require('../services/staffService');

// Register
async function register(req, res) {
  try {
    const { ten_dang_nhap, email, password, ho_ten, so_dien_thoai, vai_tro } = req.body;

    if (!ten_dang_nhap || !email || !password || !ho_ten || !vai_tro) {
      return res.status(400).json({ ok: false, message: 'Missing required fields' });
    }

    const id = await staffService.registerStaff(ten_dang_nhap, email, password, ho_ten, so_dien_thoai, vai_tro);

    res.status(201).json({
      ok: true,
      message: 'Staff registered successfully',
      id,
    });
  } catch (error) {
    res.status(400).json({ ok: false, message: error.message });
  }
}

// Login
async function login(req, res) {
  try {
    const { identity, password } = req.body;

    if (!identity || !password) {
      return res.status(400).json({ ok: false, message: 'Username and password required' });
    }

    const result = await staffService.loginStaff(identity, password);

    res.cookie('kb_token', result.token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days
    });

    res.json({
      ok: true,
      message: 'Login successful',
      token: result.token,
      staff: result.staff,
    });
  } catch (error) {
    res.status(401).json({ ok: false, message: error.message });
  }
}

// Logout
async function logout(req, res) {
  res.clearCookie('kb_token');
  res.json({ ok: true, message: 'Logged out successfully' });
}

// Get current user
async function getCurrentUser(req, res) {
  try {
    const staff = await staffService.getStaffById(req.user.id);

    if (!staff) {
      return res.status(404).json({ ok: false, message: 'User not found' });
    }

    res.json({
      ok: true,
      staff: {
        id: staff.id,
        ten_dang_nhap: staff.ten_dang_nhap,
        email: staff.email,
        ho_ten: staff.ho_ten,
        so_dien_thoai: staff.so_dien_thoai,
        vai_tro: staff.vai_tro,
        trang_thai: staff.trang_thai,
      },
    });
  } catch (error) {
    res.status(500).json({ ok: false, message: error.message });
  }
}

module.exports = {
  register,
  login,
  logout,
  getCurrentUser,
};

