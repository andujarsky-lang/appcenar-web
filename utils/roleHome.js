const homeForRole = (role) => {
    const destinations = {
        Admin: '/admin/dashboard',
        Client: '/client/home',
        Commerce: '/',
        Delivery: '/',
    };

    return destinations[role] || '/';
};

module.exports = {
    homeForRole,
};
