import React from 'react';
import { Link } from 'react-router-dom';
import Card, { CardHeader, CardBody } from '@components/Card';

// Unidad de IA dentro de Mindway Capital.
const LOGO = '/camgen-logo.jpg';
const LOGO_FULL = '/camgen-full.jpg';

const pillars = [
  {
    icon: '🦎',
    title: 'Cam · Camaleón',
    text: 'Adaptación: cambiar de forma según el entorno, el cliente y la tecnología del momento.',
  },
  {
    icon: '✨',
    title: 'Gen · Génesis',
    text: 'Generación: crear ideas, productos y soluciones nuevas con inteligencia artificial.',
  },
];

// Propuesta inicial de servicios: edítala cuando definas la oferta de la agencia
const services = [
  { icon: '🤖', title: 'Agentes y automatización', text: 'Asistentes con IA que hacen tareas repetitivas por ti o por tus clientes.' },
  { icon: '🎨', title: 'Contenido con IA', text: 'Imágenes, video, textos y marca generados y adaptados a cada canal.' },
  { icon: '🧭', title: 'Consultoría en IA', text: 'Detectar dónde la IA ahorra tiempo o dinero en un negocio y ponerla a trabajar.' },
];

const CamGen: React.FC = () => {
  const [logoOk, setLogoOk] = React.useState(true);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        {logoOk ? (
          <img src={LOGO} alt="CamGen" className="w-20 h-16 rounded-xl object-cover border border-dark-600" onError={() => setLogoOk(false)} />
        ) : (
          <span className="text-5xl" aria-label="CamGen">🦎</span>
        )}
        <div>
          <h1 className="text-4xl font-bold text-dark-100">CamGen · IA</h1>
          <p className="text-dark-400">Adaptive Generation Group · agencia de IA, una unidad de Mindway Capital</p>
        </div>
      </div>

      <div className="rounded-xl overflow-hidden border border-dark-700 bg-black grid grid-cols-1 md:grid-cols-2 items-center">
        <img src={LOGO_FULL} alt="CamGen · Adaptive Generation Group" className="w-full max-h-[420px] object-contain" />
        <div className="p-8">
          <p className="text-sm uppercase tracking-[0.3em] text-dark-400 mb-3">Adaptive Generation Group</p>
          <p className="text-3xl md:text-4xl font-bold tracking-wide text-dark-100">
            Adapt. <span className="text-sky-400">Generate.</span> Transform.
          </p>
          <p className="text-dark-300 mt-4">
            Adáptate como el camaleón y genera lo nuevo: inteligencia artificial y tecnología al servicio de tu negocio y tus inversiones.
          </p>
        </div>
      </div>

      <Card>
        <CardHeader title="Por qué CamGen" icon="💡" subtitle="Adaptarse y generar con IA y tecnología" />
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {pillars.map((p) => (
              <div key={p.title} className="p-4 bg-dark-700/50 rounded-lg border border-dark-600">
                <div className="text-3xl mb-2">{p.icon}</div>
                <h3 className="text-lg font-semibold text-dark-100">{p.title}</h3>
                <p className="text-dark-300 text-sm mt-1">{p.text}</p>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Servicios de la agencia" icon="🛠️" subtitle="Propuesta inicial, por definir" />
        <CardBody>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {services.map((s) => (
              <div key={s.title} className="p-4 bg-dark-700/50 rounded-lg border border-dark-600">
                <div className="text-2xl mb-2">{s.icon}</div>
                <h3 className="font-semibold text-dark-100">{s.title}</h3>
                <p className="text-dark-300 text-sm mt-1">{s.text}</p>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Inversiones con IA" icon="📈" subtitle="Donde se unen CamGen y Mindway Capital" />
        <CardBody>
          <p className="text-dark-300 text-sm mb-4">
            Lleva aquí tu aprendizaje del curso de inversiones con inteligencia artificial y aplícalo a tus datos reales.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link to="/personal" className="px-4 py-2 rounded-lg bg-primary-500/20 text-primary-400 border border-primary-500/30 text-sm">
              🎯 Registrar el curso como objetivo
            </Link>
            <Link to="/ibkr" className="px-4 py-2 rounded-lg bg-dark-700 text-dark-200 border border-dark-600 text-sm">
              🏦 Ver mi cartera de Interactive Brokers
            </Link>
            <Link to="/inversiones" className="px-4 py-2 rounded-lg bg-dark-700 text-dark-200 border border-dark-600 text-sm">
              💰 Mis operaciones
            </Link>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default CamGen;
