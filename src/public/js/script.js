document.addEventListener('submit', function(event) {
    if (event.target.matches('[data-confirm-delete]')) {
        const confirmation = confirm(
            'Voulez-vous vraiment supprimer cet élément ?'
        );

        if (!confirmation) {
            event.preventDefault();
        }
    }
});