import { useState } from 'react';
import { useSettings } from '../store/settings';
import { Modal } from './ui';

const STEPS = [
  { title: 'Bienvenido a DentalVerse 3D', text: 'Un laboratorio universitario virtual de odontología, gratuito y en español. Todo tu progreso se guarda solo en este dispositivo.', icon: '🦷' },
  { title: 'Atlas 3D', text: 'Gira con un dedo, haz zoom con dos y toca un diente para estudiarlo. En la vista individual puedes ver capas (esmalte, dentina, cemento, pulpa), aplicar transparencia y realizar cortes.', icon: '🧊' },
  { title: 'Odontograma', text: 'Registra hallazgos por superficie con numeración FDI en dentición permanente, temporal o mixta. Exporta e importa en JSON o imprime.', icon: '📋' },
  { title: 'Academia, laboratorio y clínica', text: 'Sigue itinerarios por niveles, practica en el microscopio virtual y resuelve pacientes ficticios explicando tu razonamiento.', icon: '🎓' },
  { title: 'Buscador global', text: 'Pulsa la lupa o ⌘K / Ctrl+K para encontrar cualquier diente, lección, caso o tejido.', icon: '🔎' },
];

export function Onboarding() {
  const { onboarded, setOnboarded } = useSettings();
  const [i, setI] = useState(0);
  if (onboarded) return null;
  const s = STEPS[i];
  const close = () => setOnboarded(true);
  return (
    <Modal open title={`Tutorial · ${i + 1}/${STEPS.length}`} onClose={close}>
      <div className="py-2 text-center">
        <div className="mb-3 text-5xl" aria-hidden>{s.icon}</div>
        <h3 className="mb-2 text-xl font-bold">{s.title}</h3>
        <p className="text-slate-600 dark:text-slate-300">{s.text}</p>
      </div>
      <div className="mt-4 flex items-center justify-between">
        <button className="btn-ghost" onClick={close}>Omitir</button>
        <div className="flex gap-1" aria-hidden>{STEPS.map((_, k) => <span key={k} className={`h-1.5 w-1.5 rounded-full ${k === i ? 'bg-accent' : 'bg-slate-300 dark:bg-slate-600'}`} />)}</div>
        {i < STEPS.length - 1
          ? <button className="btn-primary" onClick={() => setI(i + 1)}>Siguiente</button>
          : <button className="btn-primary" onClick={close}>Empezar</button>}
      </div>
    </Modal>
  );
}
