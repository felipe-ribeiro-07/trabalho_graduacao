import GraficoCorrida from '../GraficoCorrida/index';
import logo from '../../assets/logo_obsthun.svg';
import { CardSobreCadastur } from './cardCadastur';
import { CardSegmentos } from './cardSeguimentos';
import { CardSimei } from './cardSimei';
import GraficoCorridaRms from '../GraficoCorridaRSMR/index';
import ComparativoRmsrSp from '../comparativoRMSRaSP';
import AcampamentosTuristicosServices from "../../services/acampamentos_turisticos"

export function HeaderHome() {
  return (
    <div className=" ">
      <div className="flex items-center mx-6  mb-8 ">
        <h1 className="bricolage-grotesque-teste w-3/4 px-3 py-3 text-2xl font-bold leading-tight md:text-6xl">
          <span className="block text-black-600">Como o cadastro do turismo brasileiro</span>
          <span className="block text-black">cresceu,</span>
          <span className="block text-green-900">serviço por serviço</span>
        </h1>
        <div className="w-1/4 px-3 py-3">
          <img
            src={logo}
            alt="Descrição da imagem"
            className="h-full w-100 rounded-lg object-cover"
          />
        </div>
      </div>
      <div>
        <CardSobreCadastur />
      </div>
      <div className="w-2/2  mt-4 py-3 color">
        <h1 className="plus-jakarta-sans text-4xl my-5 mx-6 text-white">
          CADASTUR na Região Metropolitana de Sorocaba
        </h1>
        <div className="mx-6">
          <GraficoCorridaRms />
        </div>
      </div>
      <ComparativoRmsrSp servico={AcampamentosTuristicosServices} />
      <div className="flex items-stretch ">
        <div className="w-3/4">
          <CardSegmentos />
        </div>
        <div className="w-1/4">
          <CardSimei />
        </div>
      </div>

      <div className="w-2/2  mt-4 py-3 color">
        <h1 className="plus-jakarta-sans text-4xl my-5 mx-6 text-white">
          Evolução historica da CADASTUR
        </h1>
        <div className="mx-6">
          <GraficoCorrida></GraficoCorrida>
        </div>
      </div>
    </div>
  );
}
