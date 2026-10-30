// routes/TotaisPorSeguimento.js
const router = require('express').Router();

const TotaisPorSegmentoRepository = require("../../../../out/database/sequelize/repositories/TotaisPorSeguimentoRepositoryImpl");
const { DashboardController } = require('../controllers/DashboardController');
const {ObterTotaisPorSegmento} = require("../../../../../application/use-cases/TotaisPorSeguimentoAcumulado");

const repository = new TotaisPorSegmentoRepository();

const controller = new DashboardController({
    totaisPorSeguimento: new ObterTotaisPorSegmento(repository),
});

router.get('/', (req, res) => controller.handleTotaisPorSeguimento(req, res));

module.exports = router;