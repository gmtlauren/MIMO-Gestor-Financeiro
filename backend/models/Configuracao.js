
const mongoose = require('mongoose');

const configuracaoSchema = new mongoose.Schema({
    saldoInicial: {
        type: Number,
        required: true,
        default: 0,
        min: 0
    }
});

module.exports = mongoose.model('Configuracao', configuracaoSchema);
