import { jobs, emptyGarage, ordered, reading, plan, visitFits, budgetTotals } from './model.js';
import { icon } from './icons.js';

const $ = selector => document.querySelector(selector);
const escape = value => String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const int = number => new Intl.NumberFormat('es-ES', {useGrouping:'always'}).format(number);
const money = cents => new Intl.NumberFormat('es-ES', {style:'currency', currency:'EUR'}).format(cents / 100);
const today = () => new Intl.DateTimeFormat('sv-SE').format(new Date());
const dateLabel = date => new Intl.DateTimeFormat('es-ES',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(date+'T12:00:00Z'));
const storage = 'kilometro-pwa:' + new URL('./', location.href).pathname;
const routes = {
  resumen: ['Mi garaje', 'Resumen', 'grid'], historial: ['Historial de taller', 'Historial', 'history'],
  mantenimiento: ['Plan de mantenimiento','Mantenimiento','tools'], presupuesto: ['Presupuesto','Presupuesto','wallet']
};
const formDialog = $('#sheet');
let installEvent, timer, search = '';
const read = () => {
  const raw = localStorage.getItem(storage);
  return raw ? JSON.parse(raw) : emptyGarage();
};
let state;
try {state = read()} catch {state = emptyGarage(); $('#toast').textContent = 'El almacenamiento local no está disponible o no se pudo leer.'}

function write(change) {
  try {
    const next = read();
    change(next);
    localStorage.setItem(storage, JSON.stringify(next));
    state = next;
    render();
    return true;
  } catch (error) {
    const node = formDialog.open ? $('#sheet .error') : $('#toast');
    (node || $('#toast')).textContent = error.name === 'QuotaExceededError'
      ? 'No hay espacio en el dispositivo para guardar los cambios.' : (error.message || 'No se pudo guardar.');
    return false;
  }
}

function notify(text) {
  clearTimeout(timer);
  $('#toast').textContent = text;
  timer = setTimeout(() => $('#toast').textContent = '', 3800);
}

function button(action, label, primary=false, value='') {
  return '<button type="button" class="'+(primary?'primary':'outline')+'" data-action="'+action+'" data-value="'+escape(value)+'">'+label+'</button>';
}

function field(label, input) {return '<label class="field">'+label+input+'</label>'}
function numberInput(name, value, {required=false, step=1, max=9999999, min=0}={}) {
  return '<input name="'+name+'" type="number" inputmode="'+(step===1?'numeric':'decimal')+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+escape(value)+'" '+(required?'required':'')+'>';
}
function openDialog(title, content) {
  $('#sheet-title').textContent = title;
  $('#sheet-label').textContent = 'Cuaderno de taller';
  $('#sheet-body').innerHTML = content;
  if (!formDialog.open) formDialog.showModal();
}
function form(id, body, key='') {
  return '<form id="'+id+'" data-key="'+escape(key)+'">'+body+'<p class="error" role="alert"></p><div class="formfoot">'+button('close','Cancelar')+'<button class="primary">Guardar</button></div></form>';
}
function route() {
  const key=location.hash.slice(1);
  return Object.hasOwn(routes,key)?key:'resumen';
}
function metric(label, value, symbol) {
  return '<div class="metric"><span class="tileicon">'+icon(symbol)+'</span><div><p>'+label+'</p><strong>'+value+'</strong></div></div>';
}
function setup() {
  return '<section class="panel panelpad setup-panel"><div class="eyebrow">Mi vehículo</div><h2>Añade tu primer coche</h2><p class="sub">Empieza con un nombre y el kilometraje actual. Después podrás registrar una visita y configurar las próximas revisiones.</p><div class="actions">'+button('vehicle','Configurar mi coche',true)+'</div></section>';
}
function row(visit) {
  return '<button class="historyrow" data-action="visit" data-value="'+escape(visit.id)+'"><span class="rowmain"><strong>'+visit.jobs.map(k=>escape(jobs[k])).join(' · ')+'</strong><small>'+dateLabel(visit.date)+' · '+int(visit.km)+' km</small></span><b class="price">'+money(visit.cents)+'</b></button>';
}
function nextText(result) {
  if (!result.last) return 'Pendiente de registrar el último cambio';
  if (result.km === null && result.date === null) return 'Intervalo pendiente';
  return [result.km!==null?int(result.km)+' km':'',result.date?dateLabel(result.date):''].filter(Boolean).join(' o ');
}
function planRows(compact=false) {
  const keys=Object.keys(state.rules);
  if (!keys.length) return '<p class="help">Añade la pauta indicada en el manual o por tu taller.</p>';
  return keys.map(key=>{
    const result=plan(key,state.rules[key],state.visits,reading(state.vehicle,state.visits),today());
    return '<button class="planrow" data-action="rule" data-value="'+key+'"><span class="rowmain"><strong>'+jobs[key]+'</strong><small>'+nextText(result)+'</small>'+(compact||!result.last?'':'<small>Último trabajo · '+dateLabel(result.last.date)+' · '+int(result.last.km)+' km</small>')+'</span>'+(result.due?'<span class="tag orange">Plazo alcanzado</span>':'')+'</button>';
  }).join('');
}
function dashboard() {
  const v=state.vehicle, visits=ordered(state.visits);
  return '<section class="vehicle-panel panel panelpad"><div><div class="eyebrow">Mi vehículo</div><h2>'+escape(v.name)+'</h2><p class="odometer"><strong>'+int(reading(v,visits))+' <small>km</small></strong></p><div class="actions">'+button('vehicle','Editar vehículo y km')+'</div></div>'+(v.photo?'<img src="'+escape(v.photo)+'" alt="Foto de mi vehículo">':'')+'</section>'+
  '<section class="metrics">'+metric('Visitas',int(visits.length),'receipt')+metric('Total facturado',money(visits.reduce((n,v)=>n+v.cents,0)),'wallet')+metric('Última visita',visits.length?dateLabel(visits[0].date):'Pendiente','calendar')+'</section>'+
  '<div class="columns"><section class="panel panelpad"><h2>Próximas revisiones</h2>'+planRows(true)+'<a class="sectionlink" href="#mantenimiento">Ver plan →</a></section>'+
  '<section class="panel panelpad"><h2>Últimas visitas</h2>'+(visits.length?visits.slice(0,3).map(row).join(''):'<p class="help">El historial empezará con la primera visita que registres.</p>')+'<a class="sectionlink" href="#historial">Ver historial →</a></section></div>';
}
function historyRows() {
  const term=search.trim().toLocaleLowerCase('es');
  const rows=ordered(state.visits).filter(v=>[v.date,...v.jobs.map(k=>jobs[k])].join(' ').toLocaleLowerCase('es').includes(term));
  return rows.length?rows.map(row).join(''):'<p class="help">'+(search?'Ninguna visita coincide con la búsqueda.':'Todavía no has registrado visitas.')+'</p>';
}
function history() {
  return '<section class="panel panelpad"><div class="flexhead"><label class="searchfield">'+icon('search')+'<input type="search" id="search" aria-label="Buscar por trabajo o fecha" placeholder="Trabajo o fecha" value="'+escape(search)+'"></label>'+(state.visits.length?button('print','Guardar historial en PDF'):'')+'</div><div id="results">'+historyRows()+'</div></section>';
}
function maintenance() {
  return '<section class="panel panelpad"><div class="flexhead"><h2>Pautas de tu coche</h2>'+button('rule','Añadir pauta')+'</div><p class="sub note-gap">Configura meses, kilómetros o ambos. El aviso se activa cuando se alcanza el primero.</p>'+planRows()+'</section>';
}
function budget() {
  const keys=Object.keys(state.rules);
  const totals=budgetTotals(state.budget,state.rules);
  const amounts=money(totals.low)+(totals.low!==totals.high?' – '+money(totals.high):'');
  return '<div class="columns"><section class="panel panelpad"><h2>Trabajos previstos</h2><p class="sub note-gap">Introduce los precios con IVA que te indique el taller.</p>'+keys.map(k=>{
    const r=state.rules[k];return '<div><label class="pricecheck"><input type="checkbox" data-cost="'+k+'" '+(state.budget.includes(k)?'checked':'')+'><strong>'+jobs[k]+'</strong><span class="range">'+(r.low==null?'Sin precio':money(r.low)+' – '+money(r.high))+'</span></label>'+button('rule','Editar pauta y precio',false,k)+'</div>';
  }).join('')+'<div class="actions">'+button('rule','Añadir trabajo')+'</div></section><section class="panel panelpad totalcard"><div class="eyebrow">'+(totals.missing?'Subtotal con precio':'Total estimado')+'</div><h2 class="bigprice">'+amounts+'</h2><p>'+state.budget.length+' trabajos seleccionados'+(totals.missing?' · '+totals.missing+' sin precio':'')+'</p></section></div>';
}
function render() {
  const key=route();
  document.title=routes[key][0]+' · Kilómetro';
  $('#page-title').textContent=routes[key][0];
  $('#subtitle').textContent=({resumen:'El mantenimiento del coche, de un vistazo.',historial:'Tus visitas, trabajos e importes.',mantenimiento:'Cuándo revisar cada elemento del coche.',presupuesto:'Cuánto reservar para la próxima visita.'})[key];
  $('.pagehead [data-action=new]').hidden=!state.vehicle;
  $('.nav').innerHTML=Object.entries(routes).map(([id,[,label,symbol]])=>'<a href="#'+id+'" '+(key===id?'class="active" aria-current="page"':'')+'>'+icon(symbol)+label+'</a>').join('');
  $('#main').innerHTML=state.vehicle?({resumen:dashboard,historial:history,mantenimiento:maintenance,presupuesto:budget})[key]():setup();
}
function vehicleForm() {
  const v=state.vehicle;
  openDialog(v?'Editar vehículo y kilometraje':'Configurar mi coche',form('vehicle-form',
    field('Nombre o modelo','<input name="name" required maxlength="65" placeholder="Ej. Mi coche" value="'+escape(v?.name)+'">')+
    field('Lectura de hoy (km)',numberInput('km',v?reading(v,state.visits):'',{required:true}))+
    field('Foto del coche (opcional)','<input name="photo" type="file" accept="image/jpeg,image/png,image/webp">')+
    (v?.photo?'<label><input type="checkbox" name="removePhoto"> Quitar la foto actual</label>':'')+
    '<p class="note">Se guarda en este navegador. Puedes elegir una imagen con la matrícula oculta.</p>'));
}
function visitForm(id) {
  const v=state.visits.find(x=>x.id===id);
  openDialog(v?'Editar visita':'Registrar visita',form('visit-form',
    '<div class="fieldset">'+field('Fecha','<input required type="date" name="date" max="'+today()+'" value="'+(v?.date||today())+'">')+
    field('Kilometraje',numberInput('km',v?.km??'',{required:true}))+'</div>'+
    field('Importe total con IVA (€)',numberInput('price',v?(v.cents/100).toFixed(2):'',{required:true,step:0.01}))+
    '<fieldset class="checklist"><legend>Trabajos realizados</legend>'+Object.entries(jobs).map(([k,label])=>'<label><input type="checkbox" name="jobs" value="'+k+'" '+(v?.jobs.includes(k)?'checked':'')+'>'+label+'</label>').join('')+'</fieldset>',v?.id||''));
}
function ruleForm(key) {
  const r=state.rules[key]||{}, available=key?[key]:Object.keys(jobs).filter(k=>!Object.hasOwn(state.rules,k));
  if (!available.length) {notify('Ya hay una pauta para cada trabajo. Pulsa una para editarla.');return}
  openDialog(key?'Editar pauta y precio':'Añadir trabajo',form('rule-form',
    field('Trabajo','<select name="key">'+available.map(k=>'<option value="'+k+'">'+jobs[k]+'</option>').join('')+'</select>')+
    '<p class="note param">Intervalo desde el último cambio registrado.</p><div class="fieldset">'+field('Cada cuántos km',numberInput('km',r.km??'',{min:1}))+field('Cada cuántos meses',numberInput('months',r.months??'',{min:1,max:600}))+'</div>'+
    '<p class="note param">Precio orientativo del trabajo completo con IVA.</p><div class="fieldset">'+field('Desde (€)',numberInput('low',r.low==null?'':r.low/100,{step:0.01}))+field('Hasta (€)',numberInput('high',r.high==null?'':r.high/100,{step:0.01}))+'</div>',key||''));
}
async function photoData(file) {
  if (!['image/png','image/jpeg','image/webp'].includes(file.type)) throw Error('Elige una foto JPEG, PNG o WebP.');
  const source=await createImageBitmap(file);
  try {
    const scale=Math.min(1,1000/Math.max(source.width,source.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(source.width*scale));canvas.height=Math.max(1,Math.round(source.height*scale));
    canvas.getContext('2d').drawImage(source,0,0,canvas.width,canvas.height);
    return canvas.toDataURL('image/jpeg',0.78);
  } finally {source.close()}
}
async function submit(event) {
  const f=event.target;
  if (!formDialog.contains(f)) return;
  event.preventDefault();
  const values=new FormData(f), key=f.dataset.key;
  const val=k=>values.get(k), numeric=k=>val(k)===''?null:Number(val(k));
  const submitButton=f.querySelector('button[type=submit],button.primary');
  submitButton.disabled=true;
  try {
    let edit;
    if (f.id==='vehicle-form') {
      const name=val('name').trim(), km=numeric('km'), file=val('photo');
      if (!name) throw Error('Introduce un nombre para el coche.');
      const photo=file?.size?await photoData(file):undefined;
      edit=s=>{
        if (s.vehicle && reading(s.vehicle,s.visits)>km) throw Error('La lectura de hoy debe ser igual o superior a la última registrada.');
        s.vehicle={name,km,date:today(),photo:photo??(val('removePhoto')?null:s.vehicle?.photo||null)};
      };
    } else if (f.id==='visit-form') {
      const chosen=values.getAll('jobs');
      if (!chosen.length) throw Error('Marca al menos un trabajo realizado.');
      const row={id:key||crypto.randomUUID(),date:val('date'),km:numeric('km'),cents:Math.round(numeric('price')*100),jobs:chosen};
      edit=s=>{
        if (!visitFits(row,s.vehicle,s.visits)) throw Error('El kilometraje no encaja con las lecturas anteriores o posteriores.');
        s.visits=[...s.visits.filter(v=>v.id!==row.id),row];
      };
    } else if (f.id==='rule-form') {
      const km=numeric('km'),months=numeric('months'),low=numeric('low'),high=numeric('high');
      if (!km && !months && low===null && high===null) throw Error('Añade al menos un intervalo o un precio.');
      if ((low===null)!==(high===null) || (low!==null && high<low)) throw Error('Completa ambos precios. El máximo debe ser igual o superior al mínimo.');
      edit=s=>{s.rules[val('key')]={km,months,low:low===null?null:Math.round(low*100),high:high===null?null:Math.round(high*100)}};
    }
    if(edit && write(edit)){formDialog.close();notify('Cambios guardados en este dispositivo.')}
  } catch(error) {f.querySelector('.error').textContent=error.message}
  finally {submitButton.disabled=false}
}
function printReport() {
  const rows=ordered(state.visits);
  $('#print-report').innerHTML='<h1>Historial de taller</h1><table><thead><tr><th>Año</th><th>Trabajos</th><th>Importe</th></tr></thead><tbody>'+rows.map(v=>'<tr><td>'+v.date.slice(0,4)+'</td><td>'+v.jobs.map(k=>jobs[k]).join(', ')+'</td><td>'+money(v.cents)+'</td></tr>').join('')+'</tbody></table><p class="note-gap">Total facturado · '+money(rows.reduce((n,v)=>n+v.cents,0))+'</p>';
}
async function install() {
  if (installEvent) {const e=installEvent;installEvent=null;await e.prompt();return}
  openDialog('Instalar Kilómetro','<p class="help">En iPhone, abre la web en Safari y elige Compartir → Añadir a la pantalla de inicio. En Android u ordenador, abre el menú del navegador y selecciona la opción de instalación.</p>');
}

document.addEventListener('click',event=>{
  const el=event.target.closest('[data-action]');if(!el)return;
  const key=el.dataset.value;
  const actions={install,close:()=>formDialog.close(),vehicle:vehicleForm,new:()=>visitForm(),visit:()=>visitForm(key),rule:()=>ruleForm(key),print:()=>{printReport();window.print()}};
  actions[el.dataset.action]?.();
});
document.addEventListener('change',event=>{
  const key=event.target.dataset.cost;if(!key)return;
  const checked=event.target.checked;
  write(s=>{const chosen=new Set(s.budget);if(checked)chosen.add(key);else chosen.delete(key);s.budget=[...chosen]});
});
document.addEventListener('input',event=>{if(event.target.id==='search'){search=event.target.value;$('#results').innerHTML=historyRows()}});
document.addEventListener('submit',submit);
window.addEventListener('beforeprint',printReport);
window.addEventListener('afterprint',()=>$('#print-report').replaceChildren());
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});
window.addEventListener('storage',e=>{if(e.key===storage){state=read();render()}});
window.addEventListener('hashchange',()=>{if(formDialog.open)formDialog.close();render();window.scrollTo(0,0)});
document.querySelectorAll('[data-icon]').forEach(node=>node.innerHTML=icon(node.dataset.icon));
render();
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(()=>{});
