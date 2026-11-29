
const express = require('express');
const router = express.Router();

const Configuracao = require('../models/Configuracao');

// Buscar o saldo inicial
router.get('/saldo-inicial', async (req, res) => {
    try {
        let configuracao = await Configuracao.findOne();

        if (!configuracao) {
            configuracao = await Configuracao.create({
                saldoInicial: 0
            });
        }

        res.status(200).json(configuracao);

    } catch (erro) {
        res.status(500).json({
            mensagem: 'Erro ao buscar saldo inicial',
            erro: erro.message
        });
    }
});

// Salvar ou atualizar o saldo inicial
router.put('/saldo-inicial', async (req, res) => {
    try {
        const saldo = Number(req.body.saldoInicial);

        if (!Number.isFinite(saldo) || saldo < 0) {
            return res.status(400).json({
                mensagem: 'Informe um saldo inicial válido.'
            });
        }

        const configuracao = await Configuracao.findOneAndUpdate(
            {},
            { saldoInicial: saldo },
            {
                new: true,
                upsert: true,
                runValidators: true,
                setDefaultsOnInsert: true
            }
        );

        res.status(200).json(configuracao);

    } catch (erro) {
        res.status(500).json({
            mensagem: 'Erro ao salvar saldo inicial',
            erro: erro.message
        });
    }
});

module.exports = router;
