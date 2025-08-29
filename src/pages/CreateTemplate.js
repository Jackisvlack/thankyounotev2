
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { api } from '../api/axios';

/**
 * ThankYouNote – CreateTemplate.jsx
 * ------------------------------------------------------------------
 * A lightweight, self‑contained email template builder based on the
 * "EmailBuilder.js" interaction model (linear stack of blocks, plus
 * buttons above/below on hover) without external layout containers.
 *
 * Supported blocks: Heading, Text, Button, Image, Divider, Spacer.
 * Inspector has two tabs: Inspect (per‑block) and Style (global).
 * All blocks default to white background & black text.
 *
 * The preview on the left is LIVE (canvas) and a "Preview HTML" tab
 * renders the final email‑friendly HTML (tables + inline styles).
 *
 * Notes:
 * - No columns/containers. Every block is a full‑width row.
 * - Mobile/Desktop toggle changes the canvas width + scales content.
 * - All controls map 1:1 to the specification in the user request.
 */

// -------------------------------------------------------------------
// Helpers
// -------------------------------------------------------------------

const uid = () => Math.random().toString(36).slice(2, 9);

const FONTS = [
  { label: 'Inherit (Global)', value: 'inherit' },
  { label: 'System UI', value: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif' },
  { label: 'Modern Sans', value: 'Inter, Roboto, Helvetica, Arial, sans-serif' },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Times New Roman', value: '"Times New Roman", Times, serif' },
  { label: 'Courier New', value: '"Courier New", Courier, monospace' },
  { label: 'Arial', value: 'Arial, Helvetica, sans-serif' },
];

const defaultPadding = () => ({ top: 16, right: 16, bottom: 16, left: 16 });

const blockDefaults = {
  Heading: () => ({
    id: uid(),
    type: 'Heading',
    content: 'A great big thank you',
    level: 'h2', // h1 | h2 | h3
    color: '#111111',
    background: '#ffffff',
    fontFamily: 'inherit',
    fontWeight: '700',
    align: 'center',
    padding: defaultPadding(),
  }),
  Text: () => ({
    id: uid(),
    type: 'Text',
    content: 'Your message goes here. Keep it short and sweet.',
    color: '#111111',
    background: '#ffffff',
    fontFamily: 'inherit',
    fontSize: 16,
    fontWeight: '400',
    align: 'left',
    padding: defaultPadding(),
  }),
  Button: () => ({
    id: uid(),
    type: 'Button',
    text: 'Click me',
    url: 'https://example.com',
    width: 'auto', // auto | full
    size: 'md', // xs | sm | md | lg
    style: 'rounded', // rectangle | rounded | pill
    textColor: '#ffffff',
    buttonColor: '#4f46e5',
    background: '#ffffff',
    fontFamily: 'inherit',
    fontSize: 16,
    fontWeight: '700',
    align: 'center',
    padding: defaultPadding(),
  }),
  Image: () => ({
    id: uid(),
    type: 'Image',
    src: 'https://i.postimg.cc/MZQP4fYb/volodymyr-proskurovskyi-Zl-Pe-Hj-Yo-Ad-U-unsplash.jpg',
    alt: 'Photo by Volodymyr Proskurovskyi',
    href: 'https://unsplash.com/@proskurovskiy?utm_content=creditCopyText&utm_medium=referral&utm_source=unsplash',
    width: '450',
    height: '',
    vAlign: 'middle', // top | middle | bottom
    background: '#ffffff',
    align: 'center', // left | center | right
    padding: defaultPadding(),
  }),
  TopImage: () => ({
    id: uid(),
    type: 'Image',
    src: 'https://i.postimg.cc/tTBjhDbd/logo3.png',
    alt: 'Image',
    href: '',
    width: '',
    height: '',
    vAlign: 'middle', // top | middle | bottom
    background: '#ffffff',
    align: 'center', // left | center | right
    padding: defaultPadding(),
  }),
  Spacer: () => ({
    id: uid(),
    type: 'Spacer',
    height: 24,
  }),
  Divider: () => ({
    id: uid(),
    type: 'Divider',
    color: '#e5e7eb',
    height: 1,
    background: '#ffffff',
    padding: defaultPadding(),
  }),
};

const sizeToMetrics = (size) => {
  switch(size){
    case 'xs': return { font: 12, py: 8, px: 14 };
    case 'sm': return { font: 14, py: 10, px: 18 };
    case 'md': return { font: 16, py: 12, px: 22 };
    case 'lg': return { font: 18, py: 14, px: 26 };
    default: return { font: 16, py: 12, px: 22 };
  }
};

// -------------------------------------------------------------------
// Email HTML generator (tables + inline styles)
// -------------------------------------------------------------------

function escapeHtml(s=''){
  return s
    .replace(/&/g,'&amp;')
    .replace(/</g,'&lt;')
    .replace(/>/g,'&gt;');
}

function styleStr(obj){
  return Object.entries(obj)
    .filter(([_,v]) => v!==undefined && v!=='')
    .map(([k,v]) => `${k}:${v}`)
    .join(';');
}

function px(n){ return (n===0 || n) ? `${n}px` : ''; }

function padStyle(pad){
  const p = pad || defaultPadding();
  return {
    padding: `${px(p.top)} ${px(p.right)} ${px(p.bottom)} ${px(p.left)}`
  };
}

function tdBase(block, global){
  const ff = (block.fontFamily && block.fontFamily!=='inherit') ? block.fontFamily : global.fontFamily;
  const color = block.color || global.textColor;
  return {
    'background-color': block.background || '#ffffff',
    'text-align': block.align || 'left',
    'font-family': ff,
    color,
    ...padStyle(block.padding),
  };
}

function blockToHtml(b, global){
  // Each block renders within a single TR > TD of a 100% table
  const tdCommon = tdBase(b, global);

  if(b.type==='Heading'){
    const sizes = { h1: 32, h2: 26, h3: 20 };
    const tag = b.level || 'h2';
    const weight = b.fontWeight || '700';
    const html = `<${tag} style="${styleStr({
      'margin': '0',
      'font-size': px(sizes[tag]),
      'font-weight': weight,
      'line-height': '1.3',
      color: b.color || global.textColor,
      'font-family': (b.fontFamily && b.fontFamily!=='inherit') ? b.fontFamily : global.fontFamily,
      'text-align': b.align || 'left',
    })}">${escapeHtml(b.content||'')}</${tag}>`;
    return `<tr><td style="${styleStr(tdCommon)}">${html}</td></tr>`;
  }

  if(b.type==='Text'){
    const html = `<div style="${styleStr({
      'font-size': px(b.fontSize||16),
      'font-weight': b.fontWeight||'400',
      'line-height': '1.6',
      'text-align': b.align || 'left',
      color: b.color || global.textColor,
      'font-family': (b.fontFamily && b.fontFamily!=='inherit') ? b.fontFamily : global.fontFamily,
    })}">${(b.content||'').split('\n').map(p=>`<p style="margin:0 0 12px 0">${escapeHtml(p)}</p>`).join('')}</div>`;
    return `<tr><td style="${styleStr(tdCommon)}">${html}</td></tr>`;
  }

  if(b.type==='Button'){
    const metrics = sizeToMetrics(b.size||'md');
    const br = b.style==='pill' ? '9999px' : (b.style==='rounded' ? '12px' : '4px');
    const weight = b.fontWeight||'700';
    const width100 = (b.width==='full');
    // inner button
    const a = `<a href="${b.url||'#'}" target="_blank" rel="noopener" style="${styleStr({
      'display': 'inline-block',
      'text-decoration':'none',
      'background-color': b.buttonColor || '#4f46e5',
      'color': b.textColor || '#ffffff',
      'border-radius': br,
      'font-weight': weight,
      'font-size': px(b.fontSize||metrics.font),
      'font-family': (b.fontFamily && b.fontFamily!=='inherit') ? b.fontFamily : global.fontFamily,
      'padding': `${px(metrics.py)} ${px(metrics.px)}`,
      'text-align':'center',
      'width': width100 ? '100%' : '',
    })}">${escapeHtml(b.text||'Button')}</a>`;
    // alignment wrapper
    const wrap = `<div style="${styleStr({
      'text-align': b.align||'center',
      'width':'100%'
    })}">${a}</div>`;
    const td = { ...tdCommon, 'background-color': b.background || '#ffffff' };
    return `<tr><td style="${styleStr(td)}">${wrap}</td></tr>`;
  }

  if(b.type==='Image'){
    const align = b.align || 'center';
    const vAlign = b.vAlign || 'middle';
    const img = `<img src="${b.src||''}" alt="${escapeHtml(b.alt||'')}" style="${styleStr({
      'display':'block',
      'border': '0',
      'outline': 'none',
      'text-decoration': 'none',
      'height': b.height?px(b.height):'auto',
      'width': b.width?px(b.width):'100%',
      'max-width': '100%',
      'margin':'0 auto',
    })}" ${b.width?`width="${b.width}"`:''} ${b.height?`height="${b.height}"`:''} />`;
    const linked = b.href ? `<a href="${b.href}" target="_blank" rel="noopener">${img}</a>` : img;
    const td = { ...tdCommon, 'vertical-align': vAlign, 'text-align': align, 'background-color': b.background||'#ffffff' };
    return `<tr><td style="${styleStr(td)}">${linked}</td></tr>`;
  }

  if(b.type==='Divider'){
    const line = `<div style="${styleStr({
      width:'100%',
      height: px(b.height||1),
      'background-color': b.color || '#e5e7eb'
    })}"></div>`;
    const td = { ...tdCommon, 'background-color': b.background||'#ffffff' };
    return `<tr><td style="${styleStr(td)}">${line}</td></tr>`;
  }

  if(b.type==='Spacer'){
    return `<tr><td style="${styleStr({'height':px(b.height||24)})}">&nbsp;</td></tr>`;
  }

  return '';
}

function buildHtml({ blocks, global }){
  const width = 600; // export width
  const contentRows = blocks.map(b => blockToHtml(b, global)).join('\n');
  const tableStyle = styleStr({
    width: `${width}px`,
    'max-width': '100%',
    'margin': '0 auto',
    'background-color': global.canvasColor,
    'border-radius': px(global.canvasRadius),
    'border': global.canvasBorderColor ? `1px solid ${global.canvasBorderColor}` : '',
    'overflow': 'hidden'
  });

  return `<!doctype html>
<html>
  <head>
    <meta http-equiv="Content-Type" content="text/html; charset=UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>ThankYouNote</title>
  </head>
  <body style="margin:0; padding:0; background:${global.backdropColor};">
    <table role="presentation" cellspacing="0" cellpadding="0" border="0" align="center" style="${tableStyle}">
      <tbody>
      ${contentRows}
      </tbody>
    </table>
  </body>
</html>`;
}

// -------------------------------------------------------------------
// UI pieces
// -------------------------------------------------------------------

function ColorInput({value,onChange}){
  return (
    <input type="color" className="w-10 h-10 p-0 border rounded" value={value} onChange={e=>onChange(e.target.value)} />
  );
}

function NumberInput({value,onChange, min=0, max=200, step=1, suffix='px'}){
  return (
    <div className="flex items-center gap-2">
      <input type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(+e.target.value)} className="w-full" />
      <div className="w-14 text-right text-sm text-slate-600">{value}{suffix}</div>
    </div>
  );
}

function Pixels({label, value, onChange}){
  return (
    <div>
      <div className="text-xs mb-1 text-slate-500">{label}</div>
      <NumberInput value={value} onChange={onChange} />
    </div>
  );
}

function PaddingEditor({pad, onChange}){
  const set = (k,v)=>onChange({...pad, [k]: v});
  return (
    <div className="grid grid-cols-2 gap-3">
      <div>
        <div className="text-xs text-slate-500 mb-1">Left (px)</div>
        <input type="number" className="w-full border rounded-lg p-2" value={pad.left} onChange={e=>set('left', +e.target.value||0)} />
      </div>
      <div>
        <div className="text-xs text-slate-500 mb-1">Top (px)</div>
        <input type="number" className="w-full border rounded-lg p-2" value={pad.top} onChange={e=>set('top', +e.target.value||0)} />
      </div>
      <div>
        <div className="text-xs text-slate-500 mb-1">Right (px)</div>
        <input type="number" className="w-full border rounded-lg p-2" value={pad.right} onChange={e=>set('right', +e.target.value||0)} />
      </div>
      <div>
        <div className="text-xs text-slate-500 mb-1">Bottom (px)</div>
        <input type="number" className="w-full border rounded-lg p-2" value={pad.bottom} onChange={e=>set('bottom', +e.target.value||0)} />
      </div>
    </div>
  );
}


function Segmented({value, onChange, options}){
  return (
    <div className="grid grid-cols-3 gap-1 bg-cloud rounded-lg p-1">
      {options.map(opt => (
        <button
          key={opt.value}
          type="button"
          onClick={()=>onChange(opt.value)}
          className={`px-3 py-2 rounded-md text-sm ${value===opt.value ? 'bg-white border shadow-sm' : ''}`}
          title={opt.label}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function Align3({value,onChange}){
  const opts = [
    {label:'Left', value:'left'},
    {label:'Center', value:'center'},
    {label:'Right', value:'right'},
  ];
  return <Segmented value={value} onChange={onChange} options={opts} />;
}

function VAlign3({value,onChange}){
  const opts = [
    {label:'Up', value:'top'},
    {label:'Middle', value:'middle'},
    {label:'Down', value:'bottom'},
  ];
  return <Segmented value={value} onChange={onChange} options={opts} />;
}

function Weight2({value,onChange}){
  return (
    <Segmented value={value} onChange={onChange} options={[
      {label:'Regular', value:'400'},
      {label:'Bold', value:'700'},
      {label:'Extra', value:'800'},
    ]} />
  );
}

function Width2({value,onChange}){
  return (
    <Segmented value={value} onChange={onChange} options={[
      {label:'Auto', value:'auto'},
      {label:'Full', value:'full'},
      {label:'', value:'x', hidden:true}
    ]} />
  );
}

function ButtonSizes({value,onChange}){
  return (
    <Segmented value={value} onChange={onChange} options={[
      {label:'Xs', value:'xs'},
      {label:'Sm', value:'sm'},
      {label:'Md', value:'md'},
      {label:'Lg', value:'lg'},
    ]} />
  );
}

function ButtonStyles({value,onChange}){
  return (
    <Segmented value={value} onChange={onChange} options={[
      {label:'Rectangle', value:'rectangle'},
      {label:'Rounded', value:'rounded'},
      {label:'Pill', value:'pill'},
    ]} />
  );
}

function Level3({value,onChange}){
  return (
    <Segmented value={value} onChange={onChange} options={[
      {label:'H1', value:'h1'},
      {label:'H2', value:'h2'},
      {label:'H3', value:'h3'},
    ]} />
  );
}

// -------------------------------------------------------------------
// Inspector panels
// -------------------------------------------------------------------

function InspectPanel({ selected, update, global, setGlobal, inspectorRef, onReset }){
  const [tab, setTab] = useState('Inspect');

  useEffect(()=>{ setTab('Inspect'); }, [selected?.id]);

  const fontFamilySelect = (value, onChange) => (
    <select className="w-full border rounded-lg p-2" value={value} onChange={e=>onChange(e.target.value)}>
      {FONTS.map(f => <option key={f.label} value={f.value}>{f.label}</option>)}
    </select>
  );

  return (
    <aside ref={inspectorRef} className="w-full md:w-80 shrink-0 border-l bg-white">
      <div className="flex">
        {['Inspect','Style'].map(t=>(
          <button key={t} onClick={()=>setTab(t)} className={`flex-1 py-3 border-b ${tab===t?'bg-cloud font-semibold':'bg-white'}`}>{t}</button>
        ))}
      </div>

      <div className="p-4 space-y-4">
        {tab==='Style' && (
          <div className="space-y-5">
            <div>
              <div className="text-xs text-slate-500 mb-1">Backdrop color</div>
              <ColorInput value={global.backdropColor} onChange={v=>setGlobal({...global, backdropColor: v})} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Canvas color</div>
              <ColorInput value={global.canvasColor} onChange={v=>setGlobal({...global, canvasColor: v})} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Canvas Border color</div>
              <ColorInput value={global.canvasBorderColor} onChange={v=>setGlobal({...global, canvasBorderColor: v})} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Canvas border radius</div>
              <NumberInput value={global.canvasRadius} onChange={v=>setGlobal({...global, canvasRadius:v})} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Font family</div>
              {fontFamilySelect(global.fontFamily, v=>setGlobal({...global, fontFamily: v}))}
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Text color</div>
              <ColorInput value={global.textColor} onChange={v=>setGlobal({...global, textColor: v})} />
            </div>
          </div>
        )}

        {tab==='Inspect' && !selected && (
          <div className="text-slate-500 text-sm">Select a block to edit its settings.</div>
        )}

        {tab==='Inspect' && selected?.type==='Text' && (
          <div className="space-y-5">
            <div>
              <div className="text-xs text-slate-500 mb-1">Content</div>
              <textarea className="w-full border rounded-lg p-2" rows={6} value={selected.content} onChange={e=>update({content: e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">Text color</div>
                <ColorInput value={selected.color} onChange={v=>update({color:v})} />
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Background color</div>
                <ColorInput value={selected.background} onChange={v=>update({background:v})} />
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Font family</div>
              {fontFamilySelect(selected.fontFamily, v=>update({fontFamily:v}))}
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Font size</div>
              <NumberInput value={selected.fontSize} onChange={v=>update({fontSize:v})} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Font weight</div>
              <Weight2 value={selected.fontWeight} onChange={v=>update({fontWeight:v})} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Alignment</div>
              <Align3 value={selected.align} onChange={v=>update({align:v})} />
            </div>
            <details className="mt-2">
              <summary className="cursor-pointer text-sm font-medium">Advanced settings</summary>
              <div className="mt-3">
                <div className="text-xs text-slate-500 mb-2">Padding</div>
                <PaddingEditor pad={selected.padding} onChange={v=>update({padding:v})} />
              </div>
            </details>

            <div className="pt-2">
              <button type="button" className="mt-2 px-3 py-2 rounded border text-sm" onClick={onReset}>
                Reset to default
              </button>
            </div>
          </div>
        )}

        {tab==='Inspect' && selected?.type==='Heading' && (
          <div className="space-y-5">
            <div>
              <div className="text-xs text-slate-500 mb-1">Content</div>
              <input className="w-full border rounded-lg p-2" value={selected.content} onChange={e=>update({content: e.target.value})} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Level</div>
              <Level3 value={selected.level} onChange={v=>update({level:v})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">Text color</div>
                <ColorInput value={selected.color} onChange={v=>update({color:v})} />
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Background color</div>
                <ColorInput value={selected.background} onChange={v=>update({background:v})} />
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Font family</div>
              {fontFamilySelect(selected.fontFamily, v=>update({fontFamily:v}))}
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Font weight</div>
              <Weight2 value={selected.fontWeight} onChange={v=>update({fontWeight:v})} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Alignment</div>
              <Align3 value={selected.align} onChange={v=>update({align:v})} />
            </div>
             <details className="mt-2">
              <summary className="cursor-pointer text-sm font-medium">Advanced settings</summary>
              <div className="mt-3">
                <div className="text-xs text-slate-500 mb-2">Padding</div>
                <PaddingEditor pad={selected.padding} onChange={v=>update({padding:v})} />
              </div>
            </details>

            <div className="pt-2">
              <button type="button" className="mt-2 px-3 py-2 rounded border text-sm" onClick={onReset}>
                Reset to default
              </button>
            </div>
          </div>
        )}

        {tab==='Inspect' && selected?.type==='Button' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">Text</div>
                <input className="w-full border rounded-lg p-2" value={selected.text} onChange={e=>update({text: e.target.value})} />
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Url</div>
                <input className="w-full border rounded-lg p-2" value={selected.url} onChange={e=>update({url: e.target.value})} />
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500 mb-1">Width</div>
              <Width2 value={selected.width} onChange={v=>update({width:v})} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Size</div>
              <ButtonSizes value={selected.size} onChange={v=>update({size:v})} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Style</div>
              <ButtonStyles value={selected.style} onChange={v=>update({style:v})} />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">Text color</div>
                <ColorInput value={selected.textColor} onChange={v=>update({textColor:v})} />
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Button color</div>
                <ColorInput value={selected.buttonColor} onChange={v=>update({buttonColor:v})} />
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">BG color</div>
                <ColorInput value={selected.background} onChange={v=>update({background:v})} />
              </div>
            </div>

            <div>
              <div className="text-xs text-slate-500 mb-1">Font family</div>
              {fontFamilySelect(selected.fontFamily, v=>update({fontFamily:v}))}
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Font size</div>
              <NumberInput value={selected.fontSize} onChange={v=>update({fontSize:v})} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Font weight</div>
              <Weight2 value={selected.fontWeight} onChange={v=>update({fontWeight:v})} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Alignment</div>
              <Align3 value={selected.align} onChange={v=>update({align:v})} />
            </div>
             <details className="mt-2">
              <summary className="cursor-pointer text-sm font-medium">Advanced settings</summary>
              <div className="mt-3">
                <div className="text-xs text-slate-500 mb-2">Padding</div>
                <PaddingEditor pad={selected.padding} onChange={v=>update({padding:v})} />
              </div>
            </details>

            <div className="pt-2">
              <button type="button" className="mt-2 px-3 py-2 rounded border text-sm" onClick={onReset}>
                Reset to default
              </button>
            </div>
          </div>
        )}

        {tab==='Inspect' && selected?.type==='Image' && (
          <div className="space-y-5">
            <div>
              <div className="text-xs text-slate-500 mb-1">Source URL</div>
              <input className="w-full border rounded-lg p-2" value={selected.src} onChange={e=>update({src:e.target.value})} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">Alt text</div>
                <input className="w-full border rounded-lg p-2" value={selected.alt} onChange={e=>update({alt:e.target.value})} />
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Click through URL</div>
                <input className="w-full border rounded-lg p-2" value={selected.href} onChange={e=>update({href:e.target.value})} />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">Width (px)</div>
                <input type="number" className="w-full border rounded-lg p-2" value={selected.width} onChange={e=>update({width: e.target.value})} />
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Height (px)</div>
                <input type="number" className="w-full border rounded-lg p-2" value={selected.height} onChange={e=>update({height: e.target.value})} />
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Vertical Alignment</div>
              <VAlign3 value={selected.vAlign} onChange={v=>update({vAlign:v})} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Background color</div>
              <ColorInput value={selected.background} onChange={v=>update({background:v})} />
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Alignment</div>
              <Align3 value={selected.align} onChange={v=>update({align:v})} />
            </div>
             <details className="mt-2">
              <summary className="cursor-pointer text-sm font-medium">Advanced settings</summary>
              <div className="mt-3">
                <div className="text-xs text-slate-500 mb-2">Padding</div>
                <PaddingEditor pad={selected.padding} onChange={v=>update({padding:v})} />
              </div>
            </details>

            <div className="pt-2">
              <button type="button" className="mt-2 px-3 py-2 rounded border text-sm" onClick={onReset}>
                Reset to default
              </button>
            </div>
          </div>
        )}

        {tab==='Inspect' && selected?.type==='Spacer' && (
          <div className="space-y-5">
            <div>
              <div className="text-xs text-slate-500 mb-1">Height</div>
              <NumberInput value={selected.height} onChange={v=>update({height:v})} />
            </div>
            <div className="pt-2">
              <button type="button" className="mt-2 px-3 py-2 rounded border text-sm" onClick={onReset}>
                Reset to default
              </button>
            </div>
          </div>
        )}

        {tab==='Inspect' && selected?.type==='Divider' && (
          <div className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">Color</div>
                <ColorInput value={selected.color} onChange={v=>update({color:v})} />
              </div>
              <div>
                <div className="text-xs text-slate-500 mb-1">Height</div>
                <NumberInput value={selected.height} onChange={v=>update({height:v})} />
              </div>
            </div>
            <div>
              <div className="text-xs text-slate-500 mb-1">Background color</div>
              <ColorInput value={selected.background} onChange={v=>update({background:v})} />
            </div>
             <details className="mt-2">
              <summary className="cursor-pointer text-sm font-medium">Advanced settings</summary>
              <div className="mt-3">
                <div className="text-xs text-slate-500 mb-2">Padding</div>
                <PaddingEditor pad={selected.padding} onChange={v=>update({padding:v})} />
              </div>
            </details>

            <div className="pt-2">
              <button type="button" className="mt-2 px-3 py-2 rounded border text-sm" onClick={onReset}>
                Reset to default
              </button>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}

// -------------------------------------------------------------------
// Canvas block renderer (editing view)
// -------------------------------------------------------------------


function CanvasBlock({
  b, i, isSelected, onSelect,
  onInsertAbove, onInsertBelow,
  onMoveUp, onMoveDown, onDelete,
  global
}){
  const wrapperRef = useRef(null);
  const [hovered, setHovered] = useState(false);
  const [menu, setMenu] = useState(null); // 'above' | 'below' | null

  useEffect(()=>{ if(!hovered) setMenu(null); }, [hovered]);
  useEffect(()=>{
    const onDocClick = (e)=>{
      if (!wrapperRef.current) return;
      if (wrapperRef.current.contains(e.target)) return;
      setMenu(null);
    };
    document.addEventListener('mousedown', onDocClick);
    return ()=> document.removeEventListener('mousedown', onDocClick);
  }, []);

  const Item = () => {
    const ff = (b.fontFamily && b.fontFamily!=='inherit') ? b.fontFamily : global.fontFamily;
    const styleBox = {
      background: b.background || '#ffffff',
      color: b.color || global.textColor,
      textAlign: b.align || 'left',
      fontFamily: ff,
      paddingTop: b.padding?.top ?? 16,
      paddingBottom: b.padding?.bottom ?? 16,
      paddingLeft: b.padding?.left ?? 16,
      paddingRight: b.padding?.right ?? 16,
      border: isSelected ? '1px dashed #9CA3AF' : '1px solid transparent',
      borderRadius: 0, // ← rectangular elements only
    };

    if(b.type==='Heading'){
      const sizes = { h1: '32px', h2: '26px', h3: '20px' };
      const weight = b.fontWeight || '700';
      const Tag = b.level || 'h2';
      return <div style={styleBox}><Tag style={{ margin:0, fontSize: sizes[Tag], fontWeight: weight, lineHeight: 1.3 }}>{b.content}</Tag></div>;
    }
    if(b.type==='Text'){
      const weight = b.fontWeight || '400';
      return (
        <div style={styleBox}>
          <div style={{ fontSize: b.fontSize||16, fontWeight: weight, lineHeight: 1.6 }}>
            {(b.content||'').split('\n').map((p,idx)=>(<p key={idx} style={{margin:'0 0 12px 0'}}>{p}</p>))}
          </div>
        </div>
      );
    }
    if(b.type==='Button'){
      const metrics = sizeToMetrics(b.size||'md');
      const br = b.style==='pill' ? '9999px' : (b.style==='rounded' ? '12px' : '4px');
      const weight = b.fontWeight || '700';
      return (
        <div style={{...styleBox, background: b.background||'#ffffff'}}>
          <div style={{ textAlign: b.align||'center' }}>
            <a href={b.url||'#'} style={{
              display: b.width==='full' ? 'block' : 'inline-block',
              width: b.width==='full' ? '100%' : 'auto',
              textDecoration:'none',
              backgroundColor: b.buttonColor||'#4f46e5',
              color: b.textColor||'#ffffff',
              borderRadius: br,
              fontWeight: weight,
              fontSize: b.fontSize||metrics.font,
              padding: `${metrics.py}px ${metrics.px}px`,
            }}>{b.text||'Button'}</a>
          </div>
        </div>
      );
    }
    if(b.type==='Image'){
      return (
        <div style={{...styleBox, background: b.background||'#ffffff'}}>
          <div style={{ textAlign: b.align||'center' }}>
            {/* eslint-disable-next-line */}
            <img src={b.src||''} alt={b.alt||''} style={{ display:'inline-block', width: b.width?`${b.width}px`:'100%', height: b.height?`${b.height}px`:'auto', maxWidth:'100%' }} />
          </div>
        </div>
      );
    }
    if(b.type==='Divider'){
      return (
        <div style={{...styleBox, background: b.background||'#ffffff'}}>
          <div style={{ width:'100%', height: b.height||1, background: b.color||'#e5e7eb' }} />
        </div>
      );
    }
    if(b.type==='Spacer'){
      return <div style={{ height: b.height||24 }} />;
    }
    return null;
  };

  const Picker = ({pos}) => {
    const open = menu===pos;
    const isOtherOpen = !!menu && menu!==pos; // hide the other (+) if menu is open

    const pick = (t)=>{
      if (pos==='above') onInsertAbove(t);
      else onInsertBelow(t);
      setMenu(null);
    };

    return (
      <div
        className={`absolute left-1/2 -translate-x-1/2 ${pos==='above' ? '-top-3' : '-bottom-3'} z-20`}
        style={{
          pointerEvents: (open || (!isOtherOpen && hovered)) ? 'auto' : 'none',
          opacity: (open || (!isOtherOpen && hovered)) ? 1 : 0,
          transition:'opacity .15s ease'
        }}
      >
        <div className="relative">
          <button
            type="button"
            onMouseDown={(e)=>{ e.stopPropagation(); setMenu(open?null:pos); }}
            className="w-8 h-8 rounded-full bg-white border shadow flex items-center justify-center text-slate-600 hover:bg-cloud z-0"
            title={`Add ${pos}`}
          >
            +
          </button>

          {open && (
            // Open halfway over the "+" so cursor is already on the menu
            <div className="absolute left-1/2 -translate-x-1/2 top-1/2 z-50" style={{ zIndex: 9999 }}>
              <div className="bg-white border rounded-2xl shadow-xl p-2 w-72">
                <div className="grid grid-cols-2 gap-2">
                  {['Heading','Text','Button','Image','Divider','Spacer'].map(t => (
                    <button
                      key={t}
                      className="px-3 py-2 rounded-xl border hover:bg-cloud text-sm font-medium"
                      onMouseDown={(e)=>{ e.stopPropagation(); pick(t); }}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div
      ref={wrapperRef}
      className="relative group" /* ← no vertical margin = no gaps between blocks */
      onMouseEnter={()=>setHovered(true)}
      onMouseLeave={()=>setHovered(false)}
      onClick={(e)=>{ e.stopPropagation(); onSelect(); }}
    >
      <Picker pos="above" />
      <Item />
      <Picker pos="below" />

      {/* side actions: persist while selected OR hovered; hide when clicking outside */}
      <div className={`absolute -left-10 top-1/2 -translate-y-1/2 transition z-40 ${(hovered || isSelected) ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
        <div className="flex flex-col gap-2">
          <button className="w-8 h-8 bg-white border rounded shadow text-xs" onClick={(e)=>{e.stopPropagation(); onMoveUp();}}>↑</button>
          <button className="w-8 h-8 bg-white border rounded shadow text-xs" onClick={(e)=>{e.stopPropagation(); onMoveDown();}}>↓</button>
          <button className="w-8 h-8 bg-white border rounded shadow text-xs" onClick={(e)=>{e.stopPropagation(); onDelete();}}>✕</button>
        </div>
      </div>
    </div>
  );
}



// -------------------------------------------------------------------
// Main component
// -------------------------------------------------------------------

export default function CreateTemplate(){
  const params = new URLSearchParams(useLocation().search);
  const templateId = params.get('id');

  useEffect(()=>{
    (async()=>{
      if(!templateId) return;
      try{
        const { data } = await api.get(`/templates/${templateId}`);
        if (data?.name) setName(data.name);
        if (data?.subject) setSubject(data.subject);
        if (data?.design) {
          if (data.design.blocks) setBlocks(data.design.blocks);
          if (data.design.global) setGlobal(prev => ({ ...prev, ...data.design.global }));
        }
      }catch(e){
        console.warn('Could not load template', e);
      }
    })();
  }, [templateId]);

  // Global style
  const [global, setGlobal] = useState({
    backdropColor: '#ffffff',
    canvasColor: '#ffffff',
    canvasBorderColor: '#ffffff',
    canvasRadius: 8,
    fontFamily: 'Inter, Roboto, Helvetica, Arial, sans-serif',
    textColor: '#111111',
  });

  // Blocks (linear stack)
  const [blocks, setBlocks] = useState(()=> {
    // a simple starter that resembles the screenshot
    const starter = [
      { ...blockDefaults.TopImage(), align:'center', padding: ({ top: 0, right: 16, bottom: 0, left: 16 }) },
      { ...blockDefaults.Heading(), content: 'A great big thank you', level:'h2', align:'center', padding: ({ top: 0, right: 16, bottom: 0, left: 16 }) },
      { ...blockDefaults.Text(), content: 'for shopping with [input-shop-name]', align:'center', padding: ({ top: 0, right: 16, bottom: 0, left: 16 }) },
      { ...blockDefaults.Spacer(), align:'center' },
      { ...blockDefaults.Text(), content: 'By shopping with us, you are supporting a small, local business that takes pride in handcrafting every item to the highest quality.', align:'center', padding: ({ top: 0, right: 16, bottom: 0, left: 16 }) },
      { ...blockDefaults.Image(), align:'center', padding: ({ top: 0, right: 16, bottom: 16, left: 16 }) },
      { ...blockDefaults.Text(), align:'center', content: 'As a token of our appreciation, use the coupon code below to save 20% on your next order!', padding: ({ top: 0, right: 16, bottom: 0, left: 16 }) },
      { ...blockDefaults.Button(), text:'TYNSAVE20', align:'center', width:'auto', padding: ({ top: 0, right: 16, bottom: 16, left: 16 }) },
      { ...blockDefaults.Text(), align:'center', content: 'Yours truly,', padding: ({ top: 0, right: 16, bottom: 0, left: 16 }) },
      { ...blockDefaults.Text(), align:'center', content: 'ThankYouNote team', padding: ({ top: 0, right: 16, bottom: 0, left: 16 }), fontWeight: 'Bold' },
    ];
    starter[0].content = 'ThankYouNote';
    starter[0].level = 'h1';
    return starter;
  });

  const resetSelected = () => {
    setBlocks(list => list.map(b => {
      if (b.id !== selectedId) return b;
      const maker = blockDefaults[b.type];
      if (!maker) return b;
      const fresh = maker();
      return { ...fresh, id: b.id }; // keep same id so selection persists
    }));
  };


  const [selectedId, setSelectedId] = useState(null);
  const selected = useMemo(()=> blocks.find(b=>b.id===selectedId), [blocks, selectedId]);

  const [mode, setMode] = useState('canvas'); // 'canvas' | 'preview'
  const [device, setDevice] = useState('desktop'); // 'desktop' | 'mobile'
  const [name, setName] = useState('');
  const [subject, setSubject] = useState('');

  const widthPx = device==='desktop' ? 600 : 360;

  const editorRef = useRef(null);
  const inspectorRef = useRef(null);
  useEffect(()=>{
    const onDocDown = (e)=>{
      if (!editorRef.current) return;
      if (editorRef.current.contains(e.target)) return; // click inside canvas, keep selection
      if (inspectorRef.current && inspectorRef.current.contains(e.target)) return; // click inside inspector, keep selection
      setSelectedId(null); // click outside, deselect
    };
    document.addEventListener('mousedown', onDocDown);
    return ()=> document.removeEventListener('mousedown', onDocDown);
  }, []);

  // Core actions
  const updateSelected = (patch) => {
    setBlocks(list => list.map(b => b.id===selectedId ? { ...b, ...patch } : b));
  };
  const insertAt = (index, type) => {
    const make = blockDefaults[type];
    if(!make) return;
    setBlocks(list => {
      const copy = list.slice();
      copy.splice(index, 0, make());
      return copy;
    });
  };
  const onInsertAbove = (i, type) => insertAt(i, type);
  const onInsertBelow = (i, type) => insertAt(i+1, type);
  const onMoveUp = (i) => setBlocks(list => {
    if(i<=0) return list;
    const copy = list.slice();
    [copy[i-1], copy[i]] = [copy[i], copy[i-1]];
    return copy;
  });
  const onMoveDown = (i) => setBlocks(list => {
    if(i>=list.length-1) return list;
    const copy = list.slice();
    [copy[i+1], copy[i]] = [copy[i], copy[i+1]];
    return copy;
  });
  const onDelete = (i) => setBlocks(list => list.filter((_,idx)=>idx!==i));

  // Build HTML for preview/export
  const html = useMemo(()=> buildHtml({ blocks, global }), [blocks, global]);

  // Saving (best effort to keep parity with previous API)
  const [saving, setSaving] = useState(false);
  const saveTemplate = async () => {
    setSaving(true);
    try{
      if(!name.trim()){ alert('Please enter a template name.'); setSaving(false); return; }
      const payload = {
        id: templateId || undefined,
        name: name.trim(),
        subject: subject.trim(),
        design: { global, blocks },
        html,
      };
      if(templateId){
        await api.put(`/templates/${templateId}`, payload);
      }else{
        await api.post('/templates', payload);
      }
      alert('Template saved.');
    }catch(err){
      console.error(err);
      alert('Could not save template (see console).');
    }finally{
      setSaving(false);
    }
  };

  return (
    <section className="w-full">
      <div className="max-w-6xl mx-auto px-4 py-6 flex items-center gap-3">
        <Link to="/thankyounote" className="px-3 py-2 rounded-xl border">← Back</Link>
        <h2 className="text-2xl font-extrabold">Create template</h2>
        <div className="ml-auto flex items-center gap-2">
          <div className="bg-cloud rounded-xl p-1">
            <button onClick={()=>setDevice('desktop')} className={`px-3 py-2 rounded-lg text-sm ${device==='desktop'?'bg-white border shadow':''}`}>Desktop</button>
            <button onClick={()=>setDevice('mobile')} className={`px-3 py-2 rounded-lg text-sm ${device==='mobile'?'bg-white border shadow':''}`}>Mobile</button>
          </div>
          <div className="bg-cloud rounded-xl p-1">
            <button onClick={()=>setMode('canvas')} className={`px-3 py-2 rounded-lg text-sm ${mode==='canvas'?'bg-white border shadow':''}`}>Editor</button>
            <button onClick={()=>setMode('preview')} className={`px-3 py-2 rounded-lg text-sm ${mode==='preview'?'bg-white border shadow':''}`}>Preview HTML</button>
          </div>
        </div>
      </div>
      <div className="max-w-6xl mx-auto px-4 py-6 flex items-center gap-3">
            Template Name: <input className="w-64 border rounded-xl p-2" placeholder="Template name" value={name} onChange={e=>setName(e.target.value)} />
            Email Subject: <input className="w-64 border rounded-xl p-2" placeholder="Subject" value={subject} onChange={e=>setSubject(e.target.value)} />
            <button disabled={saving} onClick={saveTemplate} className="px-3 py-2 rounded-xl bg-mint font-semibold">
              {saving ? 'Saving…' : 'Save'}
            </button>
          </div>
      <div className="flex items-start gap-6 max-w-6xl mx-auto px-4 pb-12">
        {/* Name + Save toolbar */}
        <div className="flex-1">
          <div className="mx-auto" style={{ width: widthPx+10 }} onClick={()=> setSelectedId(null) }>
            <div className="rounded-2xl shadow-sm border overflow-visible" style={{ background: global.backdropColor }}>
              <div
                ref={editorRef}
                className="mx-auto my-6 overflow-visible"
                style={{
                  width: widthPx,
                  padding: 12,
                  boxSizing: 'border-box',
                  background: global.canvasColor,
                  borderRadius: global.canvasRadius,
                  border: global.canvasBorderColor ? `1px solid ${global.canvasBorderColor}` : undefined
                }}
              >
                {mode==='canvas' ? (
                  <div>
                    {blocks.map((b,i)=>(
                      <CanvasBlock
                        key={b.id}
                        b={b}
                        i={i}
                        global={global}
                        isSelected={selectedId===b.id}
                        onSelect={()=>setSelectedId(b.id)}
                        onInsertAbove={(type)=>onInsertAbove(i, type)}
                        onInsertBelow={(type)=>onInsertBelow(i, type)}
                        onMoveUp={()=>onMoveUp(i)}
                        onMoveDown={()=>onMoveDown(i)}
                        onDelete={()=>onDelete(i)}
                      />
                    ))}
                    {blocks.length===0 && (
                      <div className="p-8 text-center text-slate-500">
                        Empty. Hover near the top/bottom edge to add a block.
                      </div>
                    )}
                  </div>
                ) : (
                  <iframe title="preview" className="w-full h-[700px] border-0" srcDoc={html} />
                )}
              </div>
            </div>
          </div>
        </div>

        <InspectPanel
          selected={selected}
          update={updateSelected}
          global={global}
          setGlobal={setGlobal}
          inspectorRef={inspectorRef}
          onReset={resetSelected}
        />
      </div>
    </section>
  );
}
