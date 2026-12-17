
function error_log(err, req, res, next) {

    console.error(err);

    const status = err.status || 500;

    return res.status(status).render('error', {
        message: 'Une erreur est survenue.'
    });
}

function notFound(req, res) {

    return res.status(404).render('error', {
        message: 'Page introuvable.'
    });
}

module.exports = { error_log, notFound };

