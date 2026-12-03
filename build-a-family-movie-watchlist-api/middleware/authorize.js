export function authorizeModification(req, res, next) {
    const user = req.user;

    const isParent = user?.role === 'parent';

    const isChildOwner =
        user?.role === 'child' &&
        user.id != null &&
        String(user.id) === String(req.params.userId);

    if (isParent || isChildOwner) {
        return next();
    }

    return res.status(403).json({
        error: 'Access denied'
    });
}
