// routes/TotaisPorSeguimento.js
const router = require('express').Router();

const TotaisPorSegmentoRepository = require("../../../../out/database/sequelize/repositories/TotaisPorSeguimentoRepositoryImpl");
const { DashboardController } = require('../controllers/DashboardController');
const {ObterTotaisPorSegmento} = require("../../../../../application/use-cases/TotaisPorSeguimentoAcumulado");
const {BuscarTotaisSpPorSegmentoUseCase} = require("../../../../../application/use-cases/BuscarTotaisSeguimentosSP")
const repository = new TotaisPorSegmentoRepository();

const controller = new DashboardController({
    totaisPorSeguimento: new ObterTotaisPorSegmento(repository),
    buscarTotaisSpPorSegmento : new BuscarTotaisSpPorSegmentoUseCase(repository)
});

router.get('/', (req, res) => controller.handleTotaisPorSeguimento(req, res));
router.get('/sp' ,(req,res) => controller.handleTotaisSpPorSegmento(req,res))

module.exports = router;