function versVue(id, role) {
    return {
        id,
        role,
        peutGerer: role === 'admin' || role === 'super_admin',
        estSuperAdmin: role === 'super_admin'
    };
}

module.exports = { versVue };