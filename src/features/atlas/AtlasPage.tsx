import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Viewer } from '../../models/Viewer';
import { ArchScene } from '../../models/ArchScene';
import { ToothDetailScene, type DetailOptions } from '../../models/ToothDetailScene';
import { LAYER_INFO, TISSUE_COLORS, type Layer } from '../../models/materials';
import { morphologyFor, CLASS_INFO } from '../../content/teeth';
import { allTeeth, fdiToUniversal, fdiToPalmer, isValidFdi, parseFdi, toothClass, toothName, contralateral, antagonist, type Dentition } from '../../lib/fdi';
import { resolveQuality, qualityProfile, webglAvailable } from '../../lib/device';
import { useSettings } from '../../store/settings';
import { useProgress } from '../../store/progress';
import { PageHeader, Segmented, Tip } from '../../components/ui';
import { Icon } from '../../components/Icon';
import { ErrorBoundary } from '../../components/ErrorBoundary';

type View = 'arch' | 'tooth';

export default function AtlasPage() {
  const [params, setParams] = useSearchParams();
  const initial = Number(params.get('diente'));
  const [dentition, setDentition] = useState<Dentition>(isValidFdi(initial) ? parseFdi(initial).dentition : 'permanent');
  const [selected, setSelected] = useState<number | null>(isValidFdi(initial) ? initial : null);
  const [view, setView] = useState<View>(isValidFdi(initial) ? 'tooth' : 'arch');
  const [gingiva, setGingiva] = useState(false);
  const [bone, setBone] = useState(false);
  const [labels, setLabels] = useState(true);
  const [isolate, setIsolate] = useState(false);
  const [upper, setUpper] = useState(true);
  const [lower, setLower] = useState(true);
  const [layer, setLayer] = useState<Layer | null>(null);
  const [opts, setOpts] = useState<DetailOptions>({
    visible: { enamel: true, dentin: true, root: true, pulp: true },
    enamelOpacity: 1, rootOpacity: 1, section: null, sectionAxis: 'vestibulolingual', labels: true,
  });
  const { quality: qPref, detail, setDetail } = useSettings();
  const quality = resolveQuality(qPref);
  const segments = qualityProfile(quality).segments;
  const viewTooth = useProgress((s) => s.viewTooth);
  const setLastVisited = useProgress((s) => s.setLastVisited);
  const hasGL = useMemo(() => webglAvailable(), []);

  useEffect(() => {
    if (selected !== null) {
      viewTooth(selected);
      setParams({ diente: String(selected) }, { replace: true });
      setLastVisited({ title: `Atlas 3D · ${toothName(selected)}`, to: `/atlas?diente=${selected}` });
    }
  }, [selected, viewTooth, setParams, setLastVisited]);

  const changeDentition = (d: Dentition) => { setDentition(d); setSelected(null); setView('arch'); };
  const teeth = allTeeth(dentition);

  return (
    <div>
      <PageHeader eyebrow="Atlas anatómico tridimensional" title="Atlas dental 3D"
        subtitle="Modelos generados a partir de dimensiones medias publicadas. Cada grupo dentario tiene su propia corona, número de raíces y configuración."
        actions={<>
          <Segmented label="Dentición" value={dentition} onChange={changeDentition} options={[{ value: 'permanent', label: 'Permanente' }, { value: 'primary', label: 'Temporal' }]} />
          <Segmented label="Vista" value={view} onChange={(v) => { if (v === 'tooth' && selected === null) setSelected(teeth.includes(16) ? 16 : teeth[0]); setView(v); }} options={[{ value: 'arch', label: 'Arcadas' }, { value: 'tooth', label: 'Diente' }]} />
        </>} />

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="card relative h-[58dvh] min-h-[380px] overflow-hidden lg:h-[640px]">
          <div className="absolute inset-0 bg-gradient-to-b from-slate-100 to-slate-200 dark:from-slate-900 dark:to-slate-950" aria-hidden />
          {!hasGL ? (
            <div className="relative grid h-full place-items-center p-6 text-center text-sm text-slate-500">Tu navegador no admite WebGL. Puedes seguir estudiando con la ficha del diente y el resto de módulos.</div>
          ) : (
            <ErrorBoundary fallback={<div className="relative grid h-full place-items-center p-6 text-sm">No se pudo iniciar el visor 3D en este dispositivo.</div>}>
              {view === 'arch' ? (
                <Viewer key={`arch-${dentition}`} quality={quality} camera={[0, 10, dentition === 'primary' ? 80 : 115]} ariaLabel="Modelo 3D de las arcadas dentarias. Toca un diente para seleccionarlo." maxDistance={260}>
                  <ArchScene dentition={dentition} segments={segments} selected={selected} onSelect={setSelected} showGingiva={gingiva} showBone={bone} showLabels={labels} isolate={isolate} showUpper={upper} showLower={lower} />
                </Viewer>
              ) : selected !== null && (
                <Viewer key={`tooth-${selected}`} quality={quality} camera={[18, 6, 52]} minDistance={15} maxDistance={120} ariaLabel={`Modelo 3D del diente ${selected}, ${toothName(selected)}`}>
                  <ToothDetailScene fdi={selected} segments={segments + 16} options={opts} selectedLayer={layer} onSelectLayer={setLayer} />
                </Viewer>
              )}
            </ErrorBoundary>
          )}
          <div className="pointer-events-none absolute left-3 top-3 flex flex-wrap gap-2">
            <span className="chip glass">Calidad 3D: {quality === 'low' ? 'baja' : quality === 'medium' ? 'media' : 'alta'}</span>
            <span className="chip glass hidden sm:inline-flex">Arrastra para girar · pellizca o rueda para zoom</span>
          </div>
          {view === 'arch' && (
            <div className="absolute inset-x-3 bottom-3 flex flex-wrap gap-2">
              <Toggle on={upper} set={setUpper} label="Superior" />
              <Toggle on={lower} set={setLower} label="Inferior" />
              <Toggle on={labels} set={setLabels} label="Números FDI" />
              <Toggle on={gingiva} set={setGingiva} label="Encía" />
              <Toggle on={bone} set={setBone} label="Hueso alveolar" />
              <Toggle on={isolate} set={setIsolate} label="Aislar selección" />
            </div>
          )}
        </div>

        <aside className="space-y-4">
          {view === 'tooth' && selected !== null && <DetailControls opts={opts} setOpts={setOpts} layer={layer} setLayer={setLayer} />}
          {selected !== null ? (
            <ToothInfo fdi={selected} detail={detail} setDetail={setDetail} onOpen={() => setView('tooth')} onSelect={setSelected} inDetail={view === 'tooth'} />
          ) : (
            <div className="card p-5 text-sm text-slate-600 dark:text-slate-400">
              <p className="mb-2 font-semibold text-slate-900 dark:text-white">Selecciona un diente</p>
              Toca cualquier diente del modelo o elige uno de la lista para ver su ficha anatómica.
            </div>
          )}
          <div className="card p-4">
            <p className="label mb-2">Dientes ({teeth.length})</p>
            <div className="grid grid-cols-8 gap-1">
              {teeth.map((t) => (
                <button key={t} onClick={() => setSelected(t)} className={`rounded-lg py-1 text-xs font-semibold ${selected === t ? 'bg-accent text-white' : 'bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/5'}`} aria-label={toothName(t)} aria-pressed={selected === t}>{t}</button>
              ))}
            </div>
          </div>
        </aside>
      </div>
      <p className="mt-4 text-xs text-slate-500">Nota: los modelos son representaciones educativas simplificadas generadas por computadora a partir de medidas promedio (Wheeler); no reproducen la anatomía de un individuo concreto. Encía y hueso alveolar se muestran de forma esquemática.</p>
    </div>
  );
}

function Toggle({ on, set, label }: { on: boolean; set: (v: boolean) => void; label: string }) {
  return (
    <button onClick={() => set(!on)} aria-pressed={on} className={`chip glass !px-3 !py-1.5 ${on ? '!bg-accent !text-white' : ''}`}>{label}</button>
  );
}

function DetailControls({ opts, setOpts, layer, setLayer }: { opts: DetailOptions; setOpts: (o: DetailOptions) => void; layer: Layer | null; setLayer: (l: Layer | null) => void }) {
  const layers: Layer[] = ['enamel', 'dentin', 'root', 'pulp'];
  const color: Record<Layer, string> = { enamel: TISSUE_COLORS.enamel, dentin: TISSUE_COLORS.dentin, root: TISSUE_COLORS.root, pulp: TISSUE_COLORS.pulp };
  const isolateLayer = (l: Layer) => setOpts({ ...opts, visible: { enamel: false, dentin: false, root: false, pulp: false, [l]: true } });
  return (
    <div className="card space-y-4 p-5">
      <div className="flex items-center justify-between"><p className="font-semibold">Capas y cortes</p><Icon name="layers" size={18} className="text-slate-400" /></div>
      <ul className="space-y-1.5">
        {layers.map((l) => (
          <li key={l} className="flex items-center gap-2">
            <input id={`ly-${l}`} type="checkbox" checked={opts.visible[l]} onChange={(e) => setOpts({ ...opts, visible: { ...opts.visible, [l]: e.target.checked } })} className="h-4 w-4 accent-[#0a84ff]" />
            <span className="h-3 w-3 rounded-full border border-black/10" style={{ background: color[l] }} />
            <label htmlFor={`ly-${l}`} className="flex-1 text-sm">{LAYER_INFO[l].name.split(' (')[0]}</label>
            <Tip text="Mostrar solo esta capa"><button className="btn-ghost !px-2 !py-0.5 text-xs" onClick={() => { isolateLayer(l); setLayer(l); }}>Aislar</button></Tip>
          </li>
        ))}
      </ul>
      <button className="btn-secondary w-full" onClick={() => setOpts({ ...opts, visible: { enamel: true, dentin: true, root: true, pulp: true } })}>Mostrar todas</button>
      <Slider label="Transparencia del esmalte" value={1 - opts.enamelOpacity} onChange={(v) => setOpts({ ...opts, enamelOpacity: 1 - v })} />
      <Slider label="Transparencia de la raíz" value={1 - opts.rootOpacity} onChange={(v) => setOpts({ ...opts, rootOpacity: 1 - v })} />
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-sm font-medium">Plano de corte</span>
          <input type="checkbox" aria-label="Activar plano de corte" checked={opts.section !== null} onChange={(e) => setOpts({ ...opts, section: e.target.checked ? 0 : null })} className="h-4 w-4 accent-[#0a84ff]" />
        </div>
        {opts.section !== null && (
          <>
            <Segmented label="Orientación del corte" value={opts.sectionAxis} onChange={(v) => setOpts({ ...opts, sectionAxis: v })} options={[{ value: 'vestibulolingual', label: 'Mesiodistal (frontal)' }, { value: 'mesiodistal', label: 'Vestibulolingual (sagital)' }]} />
            <input type="range" min={-1} max={1} step={0.02} value={opts.section} onChange={(e) => setOpts({ ...opts, section: Number(e.target.value) })} className="mt-3 w-full accent-[#0a84ff]" aria-label="Posición del corte" />
          </>
        )}
      </div>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={opts.labels} onChange={(e) => setOpts({ ...opts, labels: e.target.checked })} className="h-4 w-4 accent-[#0a84ff]" /> Etiquetas</label>
      {layer && (
        <div className="rounded-2xl bg-accent/10 p-3 text-sm">
          <p className="font-semibold">{LAYER_INFO[layer].name}</p>
          <p className="mt-1 text-slate-600 dark:text-slate-300">{LAYER_INFO[layer].text}</p>
        </div>
      )}
    </div>
  );
}

function Slider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  return (
    <label className="block text-sm">
      <span className="mb-1 flex justify-between"><span className="font-medium">{label}</span><span className="text-slate-500">{Math.round(value * 100)}%</span></span>
      <input type="range" min={0} max={0.9} step={0.05} value={value} onChange={(e) => onChange(Number(e.target.value))} className="w-full accent-[#0a84ff]" />
    </label>
  );
}

function ToothInfo({ fdi, detail, setDetail, onOpen, onSelect, inDetail }: { fdi: number; detail: 'basic' | 'intermediate' | 'advanced'; setDetail: (d: 'basic' | 'intermediate' | 'advanced') => void; onOpen: () => void; onSelect: (f: number) => void; inDetail: boolean }) {
  const m = morphologyFor(fdi);
  const cls = CLASS_INFO[toothClass(fdi)];
  const id = parseFdi(fdi);
  const text = detail === 'basic' ? cls.basic : detail === 'intermediate' ? cls.intermediate : cls.advanced;
  return (
    <div className="card space-y-4 p-5 animate-in">
      <div>
        <p className="label">FDI {fdi} · Universal {fdiToUniversal(fdi)} · Palmer {fdiToPalmer(fdi)}</p>
        <h2 className="mt-1 text-xl font-bold">{toothName(fdi)}</h2>
        <p className="text-sm text-slate-500">{id.dentition === 'permanent' ? 'Dentición permanente' : 'Dentición temporal'} · erupción {m.eruption}</p>
      </div>
      {!inDetail && <button className="btn-primary w-full" onClick={onOpen}><Icon name="layers" size={16} /> Estudiar capas y cortes</button>}
      <Segmented label="Nivel de explicación" value={detail} onChange={setDetail} options={[{ value: 'basic', label: 'Básico' }, { value: 'intermediate', label: 'Intermedio' }, { value: 'advanced', label: 'Avanzado' }]} />
      <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">{text}</p>
      <dl className="grid grid-cols-2 gap-2 text-sm">
        <Dim k="Longitud coronaria" v={`${m.crownHeight} mm`} />
        <Dim k="Longitud radicular" v={`${Math.max(...m.roots.map((r) => r.length))} mm`} />
        <Dim k="Diámetro MD corona" v={`${m.md} mm`} />
        <Dim k="Diámetro VL corona" v={`${m.bl} mm`} />
        <Dim k="Raíces" v={`${m.roots.length}${m.roots.length > 1 ? ` (${m.roots.map((r) => r.name.toLowerCase()).join(', ')})` : ''}`} />
        <Dim k="Cúspides" v={m.cusps.length ? String(m.cusps.length) : m.form === 'canine' ? '1' : 'Borde incisal'} />
      </dl>
      <div>
        <p className="label mb-1">Conductos</p>
        <p className="text-sm text-slate-700 dark:text-slate-300">{m.canals}</p>
      </div>
      {m.notes.length > 0 && (
        <div>
          <p className="label mb-1">Rasgos de identificación</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">{m.notes.map((n) => <li key={n}>{n}</li>)}</ul>
        </div>
      )}
      {m.variations.length > 0 && (
        <div>
          <p className="label mb-1">Variaciones anatómicas frecuentes</p>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-700 dark:text-slate-300">{m.variations.map((n) => <li key={n}>{n}</li>)}</ul>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button className="btn-secondary !text-xs" onClick={() => onSelect(contralateral(fdi))}>Contralateral ({contralateral(fdi)})</button>
        <button className="btn-secondary !text-xs" onClick={() => onSelect(antagonist(fdi))}>Antagonista ({antagonist(fdi)})</button>
      </div>
      <p className="text-[11px] text-slate-500">Fuente: Nelson SJ, Wheeler's Dental Anatomy; valores medios aproximados.</p>
    </div>
  );
}

function Dim({ k, v }: { k: string; v: string }) {
  return <div className="rounded-xl bg-black/[0.03] p-2 dark:bg-white/5"><dt className="text-[11px] text-slate-500">{k}</dt><dd className="font-semibold">{v}</dd></div>;
}
