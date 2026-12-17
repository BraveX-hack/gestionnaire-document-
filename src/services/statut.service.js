
const JOUR = 24 * 60 * 60 * 1000;

function debutDuJour(date) {
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    return d;
}

function dateFin(date, durer) {
    const debutDate = debutDuJour(date);
    return new Date(debutDate.getTime() + durer * JOUR);
}

function joursRestants(date, durer) {
    const todayDate = debutDuJour(new Date());
    return Math.round((dateFin(date, durer) - todayDate) / JOUR);
}

function calculeDate(date, durer) {
    const todayDate = debutDuJour(new Date());

    const debutDate = debutDuJour(date);
    const fin = dateFin(date, durer);
    let tempsD=debutDate-todayDate;
    let tempsR=fin-todayDate;
    let status="";
    if(tempsR<0){
        status="archive";
        return status;
    }else if(tempsD<= 0){
        status="en_cours";
        return status;
    }else{
        status="en_attente";
        return status;
    }
}

function dateISO(date) {
    const d = new Date(date);
    const mois = String(d.getMonth() + 1).padStart(2, '0');
    const jour = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${mois}-${jour}`;
}

function dateFR(date) {
    return new Date(date).toLocaleDateString('fr-FR');
}

module.exports.calculeDate=calculeDate;
module.exports.dateFin=dateFin;
module.exports.joursRestants=joursRestants;
module.exports.dateISO=dateISO;
module.exports.dateFR=dateFR;
