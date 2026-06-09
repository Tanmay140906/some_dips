/**
 * allowRoles(...roles) — restrict access to users with specified roles
 * Usage: router.post('/route', protect, allowRoles('admin', 'club_member'), controller)
 */
const allowRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Not authorized' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required roles: ${roles.join(', ')}`,
      });
    }

    next();
  };
};

module.exports = { allowRoles };
