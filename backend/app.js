const express = require('express');
const cors = require('cors');

//Rotas//
const TotaisPorSegmento = require("./src/infrastructure/in/adapters/http/routes/TotaisPorSeguimento")
const AcampamentoTuristicoRoutes = require('./src/infrastructure/in/adapters/http/routes/AcampamentoTuristico');
const GuiasTuristicosRoutes = require('./src/infrastructure/in/adapters/http/routes/GuiasTuristico');
const LocadoraDeVeiculosRoutes = require('./src/infrastructure/in/adapters/http/routes/LocadoraDeVeiculos');
const AgenciasDeTurismo = require("./src/infrastructure/in/adapters/http/routes/AgenciasDeTurismo")
const CasaDeEspetaculos = require("./src/infrastructure/in/adapters/http/routes/CasaDeEspetaculos")
const CentroDeConvencoes = require("./src/infrastructure/in/adapters/http/routes/CentroDeConvencoes")
const EmpreendimentosDeApoioAoTurismoNauticoOuPesca = require("./src/infrastructure/in/adapters/http/routes/EmpreendimentosDeApoioAoTurismoNauticoOuPesca") 
const EmpreendimentosDeEntreterimentoLazerParquesAquaticos = require("./src/infrastructure/in/adapters/http/routes/EmpreendimentosDeEntretrimentoLazerParquesAquaticos")
const MeiosDeHospedagem = require("./src/infrastructure/in/adapters/http/routes/MeiosDeHospedagem")
const OrganizadoraDeEventos = require("./src/infrastructure/in/adapters/http/routes/OrganizadoraDeEventos")
const ParquesTematicos = require("./src/infrastructure/in/adapters/http/routes/ParquesTematicos")
const PrestadoresEspecializadosSeguimentoTuristico = require("./src/infrastructure/in/adapters/http/routes/PrestadoresDeServicosEspecializados")
const PrestadoresDeServicosDeInfra = require("./src/infrastructure/in/adapters/http/routes/PrestadoresDeServicosDeInfra")
const RestaurantesBaresECafes = require("./src/infrastructure/in/adapters/http/routes/RestaurantesBaresECafes")
const TransportadoraTuristicas = require("./src/infrastructure/in/adapters/http/routes/TransportadoraTuristica")
const simeiRoutes = require("./src/infrastructure/in/adapters/http/routes/SimeiCnaeRoutes").default


//necessario pra utilizar as infos do .env//
require('dotenv').config();

//Config express
const app = express();

const allowedOrigins = [
  'http://localhost:5173',
  process.env.FRONTEND_URL?.replace(/\/$/, ''),
].filter(Boolean);

app.use(cors({
  origin: allowedOrigins,
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//Rotas separadas por seguimentos
app.use('/simei-cnaes' , simeiRoutes)
app.use('/totais' , TotaisPorSegmento)
app.use('/acampamento-turistico', AcampamentoTuristicoRoutes);
app.use('/guias-turisticos', GuiasTuristicosRoutes);
app.use('/locadora-de-veiculos', LocadoraDeVeiculosRoutes);
app.use('/agencias-de-turismo', AgenciasDeTurismo);
app.use('/casa-de-espetaculos', CasaDeEspetaculos);
app.use('/centro-de-convencoes', CentroDeConvencoes);
app.use('/empreendimentos-de-apoio-ao-turismo-nautico-ou-pesca', EmpreendimentosDeApoioAoTurismoNauticoOuPesca);
app.use('/empreendimentos-de-entretenimento-lazer-parques-aquaticos', EmpreendimentosDeEntreterimentoLazerParquesAquaticos);
app.use('/meios-de-hospedagem', MeiosDeHospedagem);
app.use('/organizadora-de-eventos', OrganizadoraDeEventos);
app.use('/parques-tematicos', ParquesTematicos);
app.use('/prestadores-especializados-seguimento-turistico' , PrestadoresEspecializadosSeguimentoTuristico)
app.use('/prestadores-de-servicos-de-infra', PrestadoresDeServicosDeInfra)
app.use('/restaurantes-bares-e-cafes', RestaurantesBaresECafes)
app.use('/transportadora-turisticas', TransportadoraTuristicas)

//


app.get('/', (req, res) => {
  res.json({ message: 'API rodando com sucesso' });
});


module.exports = app;