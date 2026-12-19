import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../api/client.js';
import { useAuth } from '../auth/auth-context.js';
import { ConfirmationDialog, DataTable, EmptyState, ErrorState, FormCard, LoadingState, PageHeader, Pagination, SearchBar, StatusToggle } from '../components/AdminComponents.jsx';

import { pageSize as LIMIT, takeProducts } from '../api/productList.js';
const money = (value) => Number.isInteger(value) ? (value / 100).toFixed(2) : '';
const apiError = (error) => error?.code === 'VERSION_CONFLICT' ? 'This product changed while you were editing. Reload before saving.' : error?.message || 'The request could not be completed.';
const src = (asset) => asset?._id ? `${api.defaults.baseURL}/assets/${asset._id}/s` : '';
const decimalValue = (value) => value && typeof value === 'object' && value.$numberDecimal ? value.$numberDecimal : value;
// The API accepts weights and rates only as plain decimal strings ("1500", "0.54"), never as JSON numbers.
const decimalString = (value) => { const v = decimalValue(value); return typeof v === 'number' ? (Number.isFinite(v) ? String(v) : '') : v; };
const DECIMAL_PATTERN = /^\d+(\.\d{1,6})?$/;
const FIELD_LABELS = { form: 'Request', name: 'Product name', category: 'Category', brand: 'Brand', sku: 'Product code / SKU', tags: 'Tags', goldKarat: 'Gold karat', purityOptions: 'Purity options', grossWeightG: 'Gross weight', goldWeightG: 'Gold weight', diamondWeightCt: 'Diamond weight', diamondRatePerCt: 'Diamond rate (₹ per ct)', diamondPcs: 'Diamond pieces', clarity: 'Clarity', color: 'Colour', metalPurity: 'Metal purity', netWeightG: 'Net weight', wastagePercent: 'Wastage %', makingChargePerG: 'Making charge rate (₹ per g)', taxPercent: 'GST (%)', discount: 'Discount', minOrderQty: 'Minimum order quantity', shippingCostPaise: 'Shipping cost', priceOverridePaise: 'Price override', compareAtPaise: 'Original price', images: 'Images', thumbnail: 'Thumbnail', youtubeUrl: 'YouTube URL', metaTitle: 'Meta title', metaDescription: 'Meta description', metaImage: 'Meta image', priceChart: 'Price chart' };
const fieldLabel = (field) => FIELD_LABELS[field] || field;
// Turn raw schema messages ("Invalid input: expected string, received number") into something an admin can act on.
function friendlyIssue(message) {
  if (/received (undefined|null)/i.test(message) || /^required$/i.test(message)) return 'This field is required.';
  if (/expected (string|number), received/i.test(message) || /plain decimal string/i.test(message)) return 'Enter a valid number (up to 6 decimal places).';
  const text = message.replace(/^Invalid input:\s*/i, '').trim();
  return text ? text.charAt(0).toUpperCase() + text.slice(1) : 'This value is not valid.';
}
// The API reports validation failures as "field: message. field2: message"; split them back out per field.
function validationIssues(error) {
  if (error?.code !== 'VALIDATION_ERROR' || !error.message) return null;
  const issues = {};
  for (const part of error.message.split(/\.\s+(?=[\w.]*:\s)/)) {
    const at = part.indexOf(': ');
    if (at < 0) continue;
    const field = part.slice(0, at).trim().split('.')[0] || 'form';
    if (!issues[field]) issues[field] = friendlyIssue(part.slice(at + 2).replace(/\.$/, ''));
  }
  return Object.keys(issues).length ? issues : null;
}
function localIssues(product) {
  const issues = {};
  if (!String(product.name || '').trim()) issues.name = 'This field is required.';
  if (!product.category) issues.category = 'Choose a category.';
  for (const field of PRODUCT_DECIMAL_FIELDS) {
    const value = decimalString(product[field]);
    if (value != null && value !== '' && !DECIMAL_PATTERN.test(String(value))) issues[field] = 'Enter a positive number with up to 6 decimal places.';
  }
  return Object.keys(issues).length ? issues : null;
}
const qualityKey=value=>String(value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
function pickDiamondRate(rates,product){const byKey=new Map(rates.map(rate=>[qualityKey(rate.quality),rate]));const wanted=[`${product.color||''}${product.clarity||''}`,`${product.clarity||''}${product.color||''}`,'EF-VVS'].map(qualityKey).filter(Boolean);return wanted.map(key=>byKey.get(key)).find(Boolean)||rates[0]||null}
const PRODUCT_EDIT_FIELDS=['name','descriptionHtml','shortDescription','category','brand','tags','isBridal','metalLabel','metalColour','goldKarat','purityOptions','grossWeightG','goldWeightG','diamondWeightCt','diamondRatePerCt','diamondPcs','clarity','color','metalPurity','netWeightG','wastagePercent','makingChargePerG','taxPercent','discount','minOrderQty','shippingCostPaise','shippingMultiplyQty','priceOverridePaise','compareAtPaise','images','thumbnail','youtubeUrl','metaTitle','metaDescription','metaImage','priceChart'];
const PRODUCT_DECIMAL_FIELDS=['grossWeightG','goldWeightG','diamondWeightCt','diamondRatePerCt','netWeightG','makingChargePerG'];
// Karat variants the customer can pick. Older products without a list are shown both 18 KT and 22 KT on the site, so mirror that here.
const VARIANT_KARATS=[18,22];
function karatVariants(product){const list=(product.purityOptions||[]).filter(o=>o.enabled!==false&&VARIANT_KARATS.includes(Number(o.karat))).map(o=>({karat:Number(o.karat),enabled:true}));return list.length?list:VARIANT_KARATS.map(karat=>({karat,enabled:true}))}
function normalizeProduct(product){const value={...product};for(const key of ['grossWeightG','goldWeightG','goldRatePerG','totalGramWeight','diamondCarat','diamondRatePerCt','diamondWeightCt','netWeightG','makingChargePerG'])value[key]=decimalValue(value[key]);value.priceChart=(value.priceChart||[]).map(row=>({...row,weightG:decimalValue(row.weightG)}));value.category=value.category?._id||value.category;value.brand=value.brand?._id||value.brand;value.images=(value.images||[]).map(image=>({...image,asset:image.asset?._id||image.asset}));value.thumbnail=value.thumbnail?._id||value.thumbnail;value.metaImage=value.metaImage?._id||value.metaImage;value.purityOptions=karatVariants(value);return value}
function productPayload(product, includeSku = false){const fields=includeSku?[...PRODUCT_EDIT_FIELDS,'sku']:PRODUCT_EDIT_FIELDS;return Object.fromEntries(fields.filter(key=>product[key]!==undefined&&!(PRODUCT_DECIMAL_FIELDS.includes(key)&&product[key]==='')).map(key=>[key,PRODUCT_DECIMAL_FIELDS.includes(key)?decimalString(product[key]):product[key]]))}
function changedProductPayload(product, original){const current=productPayload(product);const previous=productPayload(original||{});return Object.fromEntries(Object.entries(current).filter(([key,value])=>JSON.stringify(value)!==JSON.stringify(previous[key])))}

function ProductList() {
  const { hasPermission } = useAuth();
  const [rows,setRows]=useState([]),[page,setPage]=useState(1),[pages,setPages]=useState(0),[total,setTotal]=useState(0),[state,setState]=useState('loading'),[error,setError]=useState('');
  const [term,setTerm]=useState(''),[query,setQuery]=useState(''),[status,setStatus]=useState(''),[verification,setVerification]=useState(''),[category,setCategory]=useState(''),[options,setOptions]=useState(null),[archive,setArchive]=useState(null),[feedback,setFeedback]=useState('');
  const [refresh, setRefresh] = useState(0);
  const [optionsAttempt, setOptionsAttempt] = useState(0);
  const [optionsFailed, setOptionsFailed] = useState(false);
  const load = useCallback(() => setRefresh(value => value + 1), []);

  // The category filter is independent of the current page and search.
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(async () => {
      try {
        const response = await api.get('/products/admin/options', { signal });
        if (!signal.aborted) setOptions(response.data.data?.categories || []);
      } catch {
        if (!signal.aborted) setOptionsFailed(true);
      }
    }, 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [optionsAttempt]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const timer = setTimeout(async () => {
      setState('loading');
      setError('');
      try {
        const preview = page === 1 && !query && !status && !verification && !category && !refresh
          ? takeProducts(hasPermission) : null;
        const list = await (preview || api.get('/products/admin/list', {
          signal,
          params: {
            page, limit: LIMIT, q: query || undefined, status: status || undefined,
            verification: verification || undefined, cat: category || undefined,
          },
        }));
        if (signal.aborted) return;
        setRows(list.data.data || []);
        setTotal(list.data.pagination?.total || 0);
        setPages(list.data.pagination?.pages || 0);
        setState('ready');
      } catch (error) {
        if (signal.aborted) return;
        setError(apiError(error));
        setState('error');
      }
    }, 0);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [page, query, status, verification, category, refresh, hasPermission]);
  const toggle=useCallback(async(row,value)=>{try{await api.post(`/products/${row._id}/status`,{isActive:value,version:row.__v});load()}catch(e){setFeedback(apiError(e))}},[load]);
  const archiveProduct=async()=>{if(!archive)return;try{await api.delete(`/products/${archive._id}`,{data:{version:archive.__v}});setArchive(null);load()}catch(e){setFeedback(apiError(e))}};
  const columns=[
    {key:'sl',label:'SL.',render:r=>Math.max(1,total-(page-1)*LIMIT-rows.indexOf(r))},
    {key:'name',label:'Product Name',render:r=><span className="product-name-cell">{r.thumbnail&&<img loading="lazy" decoding="async" src={src(r.thumbnail)} alt="" width="42" height="42"/>}<span><Link to={`/admin/product/detail/${r._id}`}>{r.name}</Link><small>{r.sku}</small></span></span>},
    {key:'karat',label:'Gold Karat',render:r=>r.goldKarat||<span className="text-muted">—</span>},
    {key:'weight',label:'Gold Weight',render:r=>r.goldWeightG?`${decimalValue(r.goldWeightG)} g`:<span className="text-muted">—</span>},
    {key:'sellingPrice',label:'Selling Price',render:r=>Number.isInteger(r.pricePaise)&&r.pricePaise>0?`₹${money(r.pricePaise)}`:<span className="text-muted">—</span>},
    {key:'goldPrice',label:'Gold Price',render:r=>Number.isInteger(r.goldPricePaise)?`₹${money(r.goldPricePaise)}`:<span className="text-muted">—</span>},
    {key:'diamondWeight',label:'Diamond Weight',render:r=>r.diamondWeightCt?`${decimalValue(r.diamondWeightCt)} ct`:<span className="text-muted">—</span>},
    {key:'diamondPrice',label:'Diamond Price',render:r=>r.priceVerification==='verified'&&Number.isInteger(r.diamondPricePaise)?`₹${money(r.diamondPricePaise)}`:<span className="text-muted">—</span>},
    {key:'status',label:'Status',render:r=><span className="status-badges"><span className={`status-badge ${r.status}`}>{r.status.charAt(0).toUpperCase()+r.status.slice(1)}</span><span className={`status-badge ${r.verification}`}>{r.verification==='verified'?'Verified':'Pending'}</span>{r.priceVerification==='verified'&&<span className="status-badge verified">Price verified</span>}</span>},
    {key:'active',label:'Active Status',render:r=><StatusToggle checked={r.isActive} disabled={!hasPermission('product.update')||r.status==='archived'} label={`Active: ${r.name}`} onChange={v=>toggle(r,v)}/>},
    {key:'action',label:'Action',render:r=><span className="product-actions">{r.status!=='archived'&&hasPermission('product.update')&&<Link className="button secondary" to={`/admin/product/edit/${r._id}`}>Edit</Link>}{hasPermission('product.archive')&&<button className="button danger" onClick={()=>setArchive(r)} disabled={r.status==='archived'}>Archive</button>}</span>},
  ];
  return <main className="admin-page product-management"><PageHeader title="In-House Product List" subtitle={`${total} products`}>{hasPermission('product.create')&&<Link className="button" to="/admin/product/add-new">Add New Product</Link>}{hasPermission('product.export')&&<a className="button secondary" href={`${api.defaults.baseURL}/products/admin/export`}>Export CSV</a>}</PageHeader>
    <FormCard><div className="product-filters"><SearchBar value={term} onChange={setTerm} onSearch={v=>{setQuery(v.trim());setPage(1)}} label="Product name or SKU"/><button className="button secondary" onClick={()=>{setTerm('');setQuery('');setStatus('');setVerification('');setCategory('');setPage(1)}}>Reset</button><select aria-label="Status filter" value={status} onChange={e=>{setStatus(e.target.value);setPage(1)}}><option value="">All statuses</option><option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option></select><select aria-label="Verification filter" value={verification} onChange={e=>{setVerification(e.target.value);setPage(1)}}><option value="">All verification</option><option value="pending">Pending</option><option value="verified">Verified</option></select><select aria-label="Category filter" disabled={!options} value={category} onChange={e=>{setCategory(e.target.value);setPage(1)}}><option value="">{options || optionsFailed ? 'All categories' : 'Loading categories...'}</option>{options?.map(c=><option key={c._id} value={c.slug}>{c.name}</option>)}</select></div>
      {optionsFailed && <p role="alert">Categories unavailable.{' '}
        <button type="button" className="button secondary" onClick={() => {
          setOptionsFailed(false);
          setOptionsAttempt(value => value + 1);
        }}>Retry categories</button>
      </p>}
      {feedback&&<p role="alert">{feedback}</p>}{state==='loading'?<LoadingState/>:state==='error'?<ErrorState message={error} onRetry={load}/>:<><DataTable label="Products" columns={columns} rows={rows} rowKey={r=>r._id} empty={<EmptyState message="No products match these filters."/>}/><Pagination page={page} pages={pages} onPage={setPage}/></>}</FormCard>
    <ConfirmationDialog open={Boolean(archive)} title="Archive product?" onCancel={()=>setArchive(null)} onConfirm={archiveProduct}><p>Archive {archive?.name}? It will be retained and removed from the public catalogue.</p></ConfirmationDialog>
  </main>;
}

function KaratVariants({value,defaultKarat,onChange}){
 const karats=value.map(o=>o.karat);
 const set=(list,nextDefault)=>onChange(list.map(karat=>({karat,enabled:true})),nextDefault);
 const add=karat=>set([...karats,karat].sort((a,b)=>a-b),karats.includes(defaultKarat)?defaultKarat:karat);
 const remove=karat=>{const rest=karats.filter(k=>k!==karat);set(rest,defaultKarat===karat?rest[0]:defaultKarat)};
 const missing=VARIANT_KARATS.filter(k=>!karats.includes(k));
 return <div className="pf-variants">
  {karats.map(karat=>{const isDefault=karat===defaultKarat;return <span key={karat} className={`pf-variant ${isDefault?'default':''}`}>
   <strong>{karat} KT</strong>
   {isDefault?<em>Default</em>:<button type="button" className="pf-variant-link" onClick={()=>set(karats,karat)}>Make default</button>}
   <button type="button" className="pf-variant-remove" aria-label={`Remove ${karat} KT variant`} title={karats.length===1?'A product needs at least one karat':`Remove ${karat} KT`} disabled={karats.length===1} onClick={()=>remove(karat)}>×</button>
  </span>})}
  {missing.map(karat=><button type="button" key={karat} className="pf-variant-add" onClick={()=>add(karat)}>+ Add {karat} KT</button>)}
 </div>;
}

function TagPicker({options,value,onChange}){
 const selected=new Set(value);
 const toggle=name=>onChange(selected.has(name)?value.filter(v=>v!==name):[...value,name]);
 if(!options.length)return <span className="product-tag-empty">No tags yet. Create them under Product Management → Tags.</span>;
 return <span className="product-tag-picker" role="group" aria-label="Tags">{options.map(tag=><button type="button" key={tag._id} aria-pressed={selected.has(tag.name)} className={selected.has(tag.name)?'on':''} onClick={()=>toggle(tag.name)}>{tag.name}</button>)}</span>;
}
function setPath(obj,path,value){const out={...obj};const [a,b]=path.split('.');if(b)out[a]={...(obj[a]||{}),[b]:value};else out[a]=value;return out}
function ProductForm(){
 const {id}=useParams();const navigate=useNavigate();const {hasPermission}=useAuth();const editing=Boolean(id);
 const [data,setData]=useState({name:'',category:'',sku:'',goldKarat:18,metalColour:'yellow',purityOptions:[{karat:18,enabled:true}],taxPercent:3,wastagePercent:15,makingChargePerG:'1500',diamondRatePerCt:'75000',minOrderQty:1,shippingCostPaise:0,shippingMultiplyQty:false});const [savedSnapshot,setSavedSnapshot]=useState(null);const [options,setOptions]=useState({categories:[],brands:[],tags:[]});const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[error,setError]=useState(''),[feedback,setFeedback]=useState(''),[assets,setAssets]=useState([]);const [feedbackTone,setFeedbackTone]=useState('info'),[fieldErrors,setFieldErrors]=useState({});
 const [centralGoldRates,setCentralGoldRates]=useState({});
 const [centralDiamondRates,setCentralDiamondRates]=useState([]);
 const [mediaStatus, setMediaStatus] = useState('loading');
 useEffect(() => {
   const controller = new AbortController();
   const { signal } = controller;
   Promise.all([
     api.get('/products/admin/options', { signal }),
     api.get(editing ? '/products/admin/' + id : '/products/admin/sku', { signal }),
   ]).then(([opts, detail]) => {
     if (signal.aborted) return;
     setOptions(opts.data.data);
     const initial=editing ? normalizeProduct(detail.data.data) : { sku: detail.data.data.sku, taxPercent: 3, wastagePercent: 15, makingChargePerG: '1500', diamondRatePerCt: '75000', minOrderQty: 1, shippingCostPaise: 0, shippingMultiplyQty: false };
     setData(initial);setSavedSnapshot(initial);
   }).catch(error => {
     if (!signal.aborted) setError(apiError(error));
   }).finally(() => {
     if (!signal.aborted) setLoading(false);
   });
   api.get('/assets/admin/list', { signal, params: { limit: 100 } }).then(response => {
     if (signal.aborted) return;
     setAssets(response.data.data || []);
     setMediaStatus('ready');
   }).catch(() => {
     if (!signal.aborted) setMediaStatus('error');
   });
   return () => controller.abort();
 }, [id, editing]);
 useEffect(()=>{let active=true;api.get('/admin/rates/metals',{params:{limit:100}}).then(response=>{if(!active)return;const cutoff=Date.now();const latest={};for(const rate of response.data.data||[]){const karat=Number(rate.karat);const effective=Date.parse(rate.effectiveFrom);if(![18,22].includes(karat)||!Number.isFinite(effective)||effective>cutoff)continue;if(!latest[karat]||effective>Date.parse(latest[karat].effectiveFrom))latest[karat]=rate}setCentralGoldRates(latest)}).catch(()=>{if(active)setCentralGoldRates({})});return()=>{active=false}},[]);
 useEffect(()=>{let active=true;api.get('/admin/rates/diamonds',{params:{limit:100}}).then(response=>{if(!active)return;const cutoff=Date.now();const latest=new Map();for(const rate of (response.data.data||[]).filter(r=>Date.parse(r.effectiveFrom)<=cutoff).sort((a,b)=>Date.parse(b.effectiveFrom)-Date.parse(a.effectiveFrom))){const key=qualityKey(rate.quality);if(key&&!latest.has(key))latest.set(key,rate)}setCentralDiamondRates([...latest.values()])}).catch(()=>{if(active)setCentralDiamondRates([])});return()=>{active=false}},[]);
 const clearFieldError=field=>setFieldErrors(f=>{if(!f[field])return f;const {[field]:_,...rest}=f;return rest});
 const update=(field,value)=>{clearFieldError(field.split('.')[0]);setData(d=>{const next=setPath(d,field,value);if(field==='grossWeightG'||field==='diamondWeightCt'){const gross=Number(next.grossWeightG||0),diamond=Number(next.diamondWeightCt||0),net=gross>0?gross-diamond/5:0;next.netWeightG=net>0?net.toFixed(6).replace(/0+$/,'').replace(/\.$/,''):'';if(gross>0)next.goldWeightG=net>0?next.netWeightG:''}return next})};
 const computedNetWeightG=Number(data.grossWeightG||0)-Number(data.diamondWeightCt||0)/5;
 const pricePreviewWeightG=Number(data.netWeightG|| (computedNetWeightG>0?computedNetWeightG:data.goldWeightG)||0);
 const selectedGoldRate=Number(centralGoldRates[Number(data.goldKarat)||18]?.ratePerG||0);
 const wastagePercentUsed=data.wastagePercent==null||data.wastagePercent===''?15:Number(data.wastagePercent);
 // Nose pins pay ₹2,500/g making when the rate is blank or the standard 1,500/g (same rule as the backend).
 const isNosePin=options.categories.some(c=>String(c._id)===String(data.category)&&c.slug==='nosepins');
 const ownMakingPerG=data.makingChargePerG==null||data.makingChargePerG===''?null:Number(data.makingChargePerG);
 const nosePinMaking=isNosePin&&(ownMakingPerG==null||ownMakingPerG===1500);
 const makingPerGUsed=nosePinMaking?2500:ownMakingPerG??1500;
 const wastageGrams=pricePreviewWeightG>0?pricePreviewWeightG*wastagePercentUsed/100:null;
 const calculatedWastage=selectedGoldRate>0&&pricePreviewWeightG>0?pricePreviewWeightG*selectedGoldRate*wastagePercentUsed/100:null;
 const calculatedMakingCharges=pricePreviewWeightG>0?pricePreviewWeightG*makingPerGUsed:0;
 // Mirrors the backend formula (product-pricing.service.js); the saved price always comes from the backend.
 const centralDiamondRate=pickDiamondRate(centralDiamondRates,data);
 const previewCarats=Number(data.diamondWeightCt||0);
 const calculatedValueAdded=calculatedWastage==null?null:calculatedWastage+calculatedMakingCharges;
 const calculatedGoldValue=calculatedValueAdded==null||!(pricePreviewWeightG>0)?null:selectedGoldRate*pricePreviewWeightG+calculatedValueAdded;
 const calculatedDiamondValue=previewCarats>0?(centralDiamondRate?previewCarats*Number(centralDiamondRate.ratePerCt):null):0;
 const calculatedSubtotal=calculatedGoldValue==null||calculatedDiamondValue==null?null:calculatedGoldValue+calculatedDiamondValue;
 const calculatedTotal=calculatedSubtotal==null?null:calculatedSubtotal*(1+Number(data.taxPercent??3)/100);
 const rupees=value=>value==null?null:`₹${(Math.round(value*100)/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}`;
 const previews={wastagePreview:calculatedWastage==null?'Current gold rate unavailable':rupees(calculatedWastage),makingChargesPreview:rupees(calculatedMakingCharges),valueAddedPreview:rupees(calculatedValueAdded)??'Current gold rate unavailable',goldValuePreview:rupees(calculatedGoldValue)??'Needs gross weight and gold rate',diamondRatePreview:centralDiamondRate?`₹${Number(centralDiamondRate.ratePerCt).toLocaleString('en-IN')}/ct (${centralDiamondRate.quality})`:'No diamond rate set',diamondValuePreview:rupees(calculatedDiamondValue)??'No diamond rate set',subtotalPreview:rupees(calculatedSubtotal)??'—',totalPreview:rupees(calculatedTotal)??'—'};
 const updateChartRow=(index,field,value)=>setData(d=>({...d,priceChart:(d.priceChart||[]).map((row,i)=>i===index?{...row,[field]:value}:row)}));
 const addChartRow=(kind='charge')=>setData(d=>({...d,priceChart:[...(d.priceChart||[]),{component:kind==='gold'?'Gold':'',kind,...(kind==='gold'?{weightG:''}:{valuePaise:0})}]}));
 const upload=async(e)=>{for(const file of Array.from(e.target.files||[])){try{const response=await api.post('/assets/admin/upload',file,{headers:{'Content-Type':'application/octet-stream','X-Asset-Type':'product_image','X-Asset-Filename':encodeURIComponent(file.name)}});const asset=response.data.data;setAssets(a=>[asset,...a.filter(x=>x._id!==asset._id)]);setData(d=>({...d,thumbnail:d.thumbnail||asset._id,images:[...(d.images||[]),{asset:asset._id,order:(d.images||[]).length,alt:''}]}))}catch(err){fail(err)}}e.target.value=''};
 const focusField=field=>{const el=document.getElementById(`pf-${field}`);if(el){el.scrollIntoView({behavior:'smooth',block:'center'});el.focus({preventScroll:true})}};
 const clearFeedback=()=>{setFeedback('');setFeedbackTone('info');setFieldErrors({})};
 const showIssues=issues=>{const count=Object.keys(issues).length;setFieldErrors(issues);setFeedbackTone('error');setFeedback(count===1?'Could not save. Fix the field below:':`Could not save. Fix these ${count} fields:`);focusField(Object.keys(issues)[0])};
 const fail=err=>{const issues=validationIssues(err);if(issues)return showIssues(issues);setFieldErrors({});setFeedbackTone('error');setFeedback(apiError(err))};
 const succeed=msg=>{setFieldErrors({});setFeedbackTone('success');setFeedback(msg)};
 const save=async(e)=>{e.preventDefault();clearFeedback();const local=localIssues(data);if(local){showIssues(local);return}setSaving(true);try{const payload=editing?changedProductPayload(data,savedSnapshot):productPayload(data,true);if(editing&&!Object.keys(payload).length){setFeedback('No changes to save.');return}if(editing)payload.version=data.__v;if(!editing){const result=await api.post('/products',payload);succeed('Draft saved. Product and price verification remain pending.');navigate(`/admin/product/edit/${result.data.data._id}`,{replace:true})}else{const saved=normalizeProduct((await api.put(`/products/${id}`,payload)).data.data);setData(saved);setSavedSnapshot(saved);succeed('Draft changes saved. Any changed product/pricing values require verification again.')}}catch(err){fail(err)}finally{setSaving(false)}};
 const action=async(path,body)=>{clearFeedback();try{let current=data;if(path==='publish'){const payload=changedProductPayload(data,savedSnapshot);if(Object.keys(payload).length){payload.version=data.__v;const saved=await api.put(`/products/${id}`,payload);current=normalizeProduct(saved.data.data);setData(current);setSavedSnapshot(current)}}const r=await api.post(`/products/${id}/${path}`,{...body,version:current.__v});current=normalizeProduct(r.data.data);setData(current);setSavedSnapshot(current);succeed(path==='publish'?'Product published.':'Product updated.')}catch(e){fail(e)}};
 const title=editing?'Edit Product':'Add New Product';
 if(loading)return <main className="admin-page"><PageHeader title={title}/><LoadingState/></main>;if(error)return <main className="admin-page"><PageHeader title={title}/><ErrorState message={error}/></main>;
 const unsaved=editing&&Object.keys(changedProductPayload(data,savedSnapshot)).length>0;
 const invalid=field=>fieldErrors[field]?{id:`pf-${field}`,'aria-invalid':true,'aria-describedby':`pf-${field}-error`,className:'pf-invalid'}:{id:`pf-${field}`};
 const fieldError=field=>fieldErrors[field]?<small className="pf-error" id={`pf-${field}-error`}>{fieldErrors[field]}</small>:null;
 const text=(field,props={})=><><input type="text" value={data[field]??''} onChange={e=>update(field,e.target.value)} {...invalid(field)} {...props}/>{fieldError(field)}</>;
 const decimal=(field,props={})=><><input type="number" min="0" step="any" inputMode="decimal" value={data[field]??''} onChange={e=>update(field,e.target.value)} {...invalid(field)} {...props}/>{fieldError(field)}</>;
 const whole=(field,props={})=><><input type="number" min="0" step="1" value={data[field]??''} onChange={e=>update(field,e.target.value===''?undefined:Number(e.target.value))} {...invalid(field)} {...props}/>{fieldError(field)}</>;
 const rupees_=(field)=><><span className="pf-prefix"><span aria-hidden="true">₹</span><input type="number" min="0" step="0.01" value={data[field]==null?'':Number(data[field])/100} onChange={e=>update(field,e.target.value===''?undefined:Math.round(Number(e.target.value)*100))} {...invalid(field)}/></span>{fieldError(field)}</>;
 const images=data.images||[];
 const moveImage=(from,to)=>setData(d=>{const list=[...(d.images||[])];const [item]=list.splice(from,1);list.splice(to,0,item);return {...d,images:list.map((im,i)=>({...im,order:i}))}});
 const checks=[
   ['Product details verified',data.verification==='verified'],
   ['Price verified',data.priceVerification==='verified'&&Number(data.pricePaise)>0],
   ['Category selected',Boolean(data.category)],
   ['At least one image',images.length>0],
   ['Thumbnail chosen',Boolean(data.thumbnail)],
 ];
 const ready=checks.every(([,ok])=>ok);
 const statusTone={published:'published',draft:'draft',archived:'archived'}[data.status]||'draft';
 const priceRows=[
   [`Gold rate (${Number(data.goldKarat)||18} KT)`,selectedGoldRate>0?`₹${selectedGoldRate.toLocaleString('en-IN')}/g`:'Not set'],
   ['Net weight (G)',pricePreviewWeightG>0?`${Number(pricePreviewWeightG.toFixed(3))} g`:'—'],
   [`Wastage ${wastagePercentUsed}% (K)`,previews.wastagePreview],
   ['Making charges (L)',previews.makingChargesPreview],
   ['Value added (M = K + L)',previews.valueAddedPreview],
   ['Gold value (N)',previews.goldValuePreview,'strong'],
   ['Diamond rate',previews.diamondRatePreview],
   ['Diamond value (P)',previews.diamondValuePreview,'strong'],
   ['Sub total (Q)',previews.subtotalPreview,'strong'],
   [`GST ${data.taxPercent??3}%`,calculatedSubtotal==null?'—':rupees(calculatedSubtotal*Number(data.taxPercent??3)/100)],
 ];
 return <main className="admin-page pf">
  <PageHeader title={title} subtitle={editing?`${data.name||'Untitled'} · SKU ${data.sku}`:'Fill in the details, then save. New products start as drafts.'}/>
  <form className="pf-layout" onSubmit={save}>
   <div className="pf-main">
    <FormCard title="1. Basic information">
     <div className="pf-grid">
      <Field label="Product name" required wide>{text('name',{required:true,maxLength:200,placeholder:'e.g. Floral Drop Studs'})}</Field>
      <Field label="Product code / SKU" group={!editing}>{editing?<input type="text" value={data.sku||''} readOnly/>:<span className="pf-inline">{text('sku')}<button type="button" className="button secondary" onClick={async()=>{try{const r=await api.get('/products/admin/sku');update('sku',r.data.data.sku)}catch(err){fail(err)}}}>Generate</button></span>}</Field>
      <Field label="Category" required><select required value={data.category||''} onChange={e=>update('category',e.target.value)} {...invalid('category')}><option value="">Select category</option>{options.categories.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select>{fieldError('category')}</Field>
      <Field label="Brand"><select value={data.brand||''} onChange={e=>update('brand',e.target.value)}><option value="">No brand</option>{options.brands.map(b=><option key={b._id} value={b._id}>{b.name}</option>)}</select></Field>
      <Field label="Metal type" hint="Shown on the product page and used by the shop's Metal filter"><select value={data.metalColour||''} onChange={e=>update('metalColour',e.target.value)}>{!data.metalColour&&<option value="" disabled>Select metal type</option>}<option value="yellow">Yellow gold</option><option value="rose">Rose (red) gold</option><option value="white">White gold</option></select></Field>
      <Field group label="Tags" hint="Click to add or remove. Tags power the shop filters and offer links." wide><TagPicker options={options.tags||[]} value={data.tags||[]} onChange={value=>update('tags',value)}/></Field>
      <Field label="Short description" hint="One or two lines shown near the price." wide><textarea rows={2} maxLength={500} value={data.shortDescription||''} onChange={e=>update('shortDescription',e.target.value)}/></Field>
      <Field label="Full description" wide><textarea rows={5} value={data.descriptionHtml||''} onChange={e=>update('descriptionHtml',e.target.value)}/></Field>
     </div>
    </FormCard>

    <FormCard title="2. Images">
     <label className={`pf-drop ${mediaStatus==='loading'?'disabled':''}`}>
      <input disabled={mediaStatus==='loading'} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={upload}/>
      <strong>{mediaStatus==='loading'?'Loading image library…':'Click to upload product images'}</strong>
      <small>Square 2000 × 2000 px · JPG, PNG or WebP · up to 10 MB each · you can select several</small>
     </label>
     {mediaStatus==='error'&&<p className="pf-warn" role="alert">Image library unavailable. Reload to try again.</p>}
     {images.length>0?<div className="pf-images">{images.map((image,index)=>{const asset=assets.find(a=>a._id===image.asset);const isThumb=String(data.thumbnail||'')===String(image.asset);return <div className={`pf-image ${isThumb?'thumb':''}`} key={`${image.asset}-${index}`}>
       <div className="pf-image-frame"><img src={asset?src(asset):`${api.defaults.baseURL}/assets/${image.asset}/s`} alt={image.alt||''}/>{isThumb&&<span className="pf-image-badge">Thumbnail</span>}<span className="pf-image-no">{index+1}</span></div>
       <input className="pf-alt" aria-label={`Image ${index+1} description (alt text)`} placeholder="Alt text (optional)" value={image.alt||''} onChange={e=>setData(d=>({...d,images:d.images.map((im,i)=>i===index?{...im,alt:e.target.value}:im)}))}/>
       <div className="pf-image-actions">
        <button type="button" aria-label="Move left" disabled={index===0} onClick={()=>moveImage(index,index-1)}>◀</button>
        <button type="button" aria-label="Move right" disabled={index===images.length-1} onClick={()=>moveImage(index,index+1)}>▶</button>
        {!isThumb&&<button type="button" onClick={()=>update('thumbnail',image.asset)}>Set thumbnail</button>}
        <button type="button" className="danger" onClick={()=>setData(d=>{const rest=d.images.filter((_,i)=>i!==index).map((im,i)=>({...im,order:i}));return {...d,images:rest,thumbnail:isThumb?(rest[0]?.asset||''):d.thumbnail}})}>Remove</button>
       </div>
      </div>})}</div>:<p className="pf-muted">No images yet. The first image you upload becomes the thumbnail.</p>}
     {data.thumbnail&&!images.some(im=>String(im.asset)===String(data.thumbnail))&&<p className="pf-muted">The current thumbnail is not in the gallery above. Click “Set thumbnail” on a gallery image to replace it.</p>}
    </FormCard>

    <FormCard title="3. Metal & diamonds">
     <div className="pf-grid three">
      <Field group wide label="Gold karat variants" hint="Customers choose between these on the product page; each is priced from its own gold rate. The default sets the listing price."><KaratVariants value={data.purityOptions||[]} defaultKarat={Number(data.goldKarat)} onChange={(list,karat)=>setData(d=>({...d,purityOptions:list,goldKarat:karat}))}/></Field>
      <Field label="Gross weight (g)" hint="Total weight · F">{decimal('grossWeightG',{placeholder:'0.000'})}</Field>
      <Field label="Diamond weight (ct)" hint="Total carats · H">{decimal('diamondWeightCt',{placeholder:'0.00'})}</Field>
      <Field label="Diamond pieces">{whole('diamondPcs')}</Field>
      <Field label="Net gold weight (g)" hint="Auto: F − H ÷ 5"><input type="text" readOnly className="pf-computed" value={data.netWeightG||'—'}/></Field>
      <Field label="Diamond clarity" hint="e.g. VVS, SI">{text('clarity',{maxLength:40})}</Field>
      <Field label="Diamond colour" hint="e.g. EF, GH">{text('color',{maxLength:40})}</Field>
     </div>
    </FormCard>

    <FormCard title="4. Pricing">
     <p className="pf-muted">Net weight, wastage, making charges and value added are calculated automatically from the weights in section 3. Today’s rates (from Gold &amp; Diamond Rates): {centralGoldRates[18]?`18 KT ₹${Number(centralGoldRates[18].ratePerG).toLocaleString('en-IN')}/g`:'18 KT not set'} · {centralGoldRates[22]?`22 KT ₹${Number(centralGoldRates[22].ratePerG).toLocaleString('en-IN')}/g`:'22 KT not set'} · Diamond {centralDiamondRate?`₹${Number(centralDiamondRate.ratePerCt).toLocaleString('en-IN')}/ct`:'not set'}. The price is calculated automatically when you save.</p>
     <div className="pf-grid three">
      <Field label="Net weight (g)" hint="Gross − diamond ÷ 5"><input type="text" readOnly className="pf-computed" value={pricePreviewWeightG>0?Number(pricePreviewWeightG.toFixed(3)):'Enter gross weight'}/></Field>
      <Field label={`Wastage (${wastagePercentUsed}% of net weight)`} hint={wastageGrams==null?'Net weight × 15%':`${Number(wastageGrams.toFixed(3))} g × gold rate`}><input type="text" readOnly className="pf-computed" value={previews.wastagePreview}/></Field>
      <Field label="Making charges" hint={`Net weight × ₹${makingPerGUsed.toLocaleString('en-IN')}${nosePinMaking?' (nose pins)':''}`}><input type="text" readOnly className="pf-computed" value={pricePreviewWeightG>0?previews.makingChargesPreview:'Enter gross weight'}/></Field>
      <Field label="Value added" hint="Wastage + making charges"><input type="text" readOnly className="pf-computed pf-strong" value={previews.valueAddedPreview}/></Field>
      <Field label="GST (%)" hint="Default 3">{whole('taxPercent',{max:100})}</Field>
      <Field label="Discount type"><select value={data.discount?.type||''} onChange={e=>update('discount.type',e.target.value)}><option value="">No discount</option><option value="flat">Flat ₹</option><option value="percentage">Percentage %</option></select></Field>
      <Field label={data.discount?.type==='percentage'?'Discount (%)':'Discount (₹)'}><input type="number" min="0" step="1" disabled={!data.discount?.type} value={data.discount?.value??''} onChange={e=>update('discount.value',Number(e.target.value))}/></Field>
      <Field label="Original price (₹)" hint="Optional strike-through price">{rupees_('compareAtPaise')}</Field>
     </div>
    </FormCard>

    <FormCard title="5. Shipping & order">
     <div className="pf-grid three">
      <Field label="Minimum order quantity">{whole('minOrderQty',{min:1})}</Field>
      <Field label="Shipping cost (₹)">{rupees_('shippingCostPaise')}</Field>
      <Field group label="Shipping per quantity"><label className="pf-check"><input type="checkbox" checked={Boolean(data.shippingMultiplyQty)} onChange={e=>update('shippingMultiplyQty',e.target.checked)}/> Multiply shipping by quantity</label></Field>
     </div>
    </FormCard>

    <FormCard title="6. SEO & video">
     <div className="pf-grid">
      <Field label="Meta title" hint="Shown in Google results. Leave empty to use the product name.">{text('metaTitle',{maxLength:200})}</Field>
      <Field label="YouTube video link">{text('youtubeUrl',{placeholder:'https://youtube.com/…'})}</Field>
      <Field label="Meta description" wide><textarea rows={2} value={data.metaDescription||''} onChange={e=>update('metaDescription',e.target.value)}/></Field>
      <Field label="Share image (meta image)"><select disabled={mediaStatus==='loading'} value={data.metaImage||''} onChange={e=>update('metaImage',e.target.value)}><option value="">Use the thumbnail</option>{assets.filter(a=>a.mimeType?.startsWith('image/')).map(a=><option key={a._id} value={a._id}>{a.filename}</option>)}</select></Field>
     </div>
    </FormCard>

    <details className="pf-advanced">
     <summary>Advanced: formula rates &amp; legacy pricing</summary>
     <p className="pf-muted">Change the wastage or making rate only for special pieces; leave them at 15% and ₹1,500/g to follow the standard formula. The other fields are only for older products that have no gross weight. When a gross weight is filled in above, the formula is used and everything here is ignored.</p>
     <div className="pf-grid three">
      <Field label="Wastage rate (%)" hint="Formula default 15">{whole('wastagePercent',{max:100,placeholder:'15'})}</Field>
      <Field label="Making charge rate (₹ per g)" hint={isNosePin?'Nose pins: ₹2,500/g is charged while this is 1,500 or blank':'Formula default 1,500 (nose pins: ₹2,500/g)'}>{decimal('makingChargePerG',{placeholder:'1500'})}</Field>
      <Field label="Gold weight (g)">{decimal('goldWeightG')}</Field>
      <Field label="Metal label">{text('metalLabel',{maxLength:80})}</Field>
      <Field label="Metal purity">{text('metalPurity',{maxLength:40})}</Field>
      <Field label="Manual price override (₹)" hint="Fixes the price; stops automatic pricing">{rupees_('priceOverridePaise')}</Field>
     </div>
     <h3 className="pf-subhead">Price chart rows</h3>
     {(data.priceChart||[]).map((row,index)=><div className="pf-chart-row" key={`chart-${index}`}>
      <Field label="Component"><input value={row.component||''} maxLength={100} onChange={e=>updateChartRow(index,'component',e.target.value)}/></Field>
      <Field label="Type"><select value={row.kind||'charge'} onChange={e=>updateChartRow(index,'kind',e.target.value)}><option value="gold">Gold (rate × weight)</option><option value="charge">Charge</option><option value="discount">Discount</option></select></Field>
      {row.kind==='gold'?<Field label="Gold weight (g)"><input type="number" min="0" step="any" value={decimalValue(row.weightG)||''} onChange={e=>updateChartRow(index,'weightG',e.target.value)}/></Field>:<Field label="Amount (₹)"><input type="number" min="0" step="0.01" value={Number(row.valuePaise||0)/100} onChange={e=>updateChartRow(index,'valuePaise',Math.round(Number(e.target.value||0)*100))}/></Field>}
      <button type="button" className="button secondary" onClick={()=>setData(d=>({...d,priceChart:(d.priceChart||[]).filter((_,i)=>i!==index)}))}>Remove</button>
     </div>)}
     <div className="product-form-actions"><button type="button" className="button secondary" onClick={()=>addChartRow('gold')}>+ Gold row</button><button type="button" className="button secondary" onClick={()=>addChartRow('charge')}>+ Charge</button><button type="button" className="button secondary" onClick={()=>addChartRow('discount')}>+ Discount</button></div>
    </details>
   </div>

   <aside className="pf-side">
    <section className="pf-panel">
     <div className="pf-panel-head"><h2>Status</h2>{editing&&<span className={`status-badge ${statusTone}`}>{data.status||'draft'}</span>}</div>
     {editing?<>
      <ul className="pf-checklist">{checks.map(([label,ok])=><li key={label} className={ok?'ok':''}><span aria-hidden="true">{ok?'✓':'○'}</span>{label}</li>)}</ul>
      <p className="pf-price-now">Selling price: <strong>{Number.isInteger(data.pricePaise)&&data.pricePaise>0?`₹${(data.pricePaise/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2})}`:'Not set'}</strong></p>
     </>:<p className="pf-muted">Save the draft first. Verification and publishing unlock after saving.</p>}
     {unsaved&&<p className="pf-unsaved">Unsaved changes</p>}
     {feedback&&<div className={`pf-feedback ${feedbackTone}`} role={feedbackTone==='error'?'alert':'status'}><p>{feedback}</p>{feedbackTone==='error'&&Object.keys(fieldErrors).length>0&&<ul className="pf-error-list">{Object.entries(fieldErrors).map(([field,message])=><li key={field}><button type="button" onClick={()=>focusField(field)}><strong>{fieldLabel(field)}</strong> {message}</button></li>)}</ul>}</div>}
     <div className="pf-actions">
      <button type="submit" className="button" disabled={saving}>{saving?'Saving…':editing?'Save changes':'Save draft'}</button>
      <div className="pf-verify">{editing&&hasPermission('product.verify')&&<button type="button" className="button secondary" onClick={()=>action('verification',{kind:'product',verified:data.verification!=='verified'})}>{data.verification==='verified'?'Unverify details':'Verify details'}</button>}
      {editing&&hasPermission('product.price_approve')&&<button type="button" className="button secondary" onClick={()=>action('verification',{kind:'price',verified:data.priceVerification!=='verified'})}>{data.priceVerification==='verified'?'Unverify price':'Verify price'}</button>}</div>
      {editing&&hasPermission('product.publish')&&data.status!=='published'&&<button type="button" className="button pf-publish" disabled={!ready} title={ready?'Publish to the website':'Complete the checklist first'} onClick={()=>action('publish',{})}>Publish</button>}
      <Link className="button secondary" to="/admin/product/list/in_house">Back to list</Link>
     </div>
     {editing&&!ready&&data.status!=='published'&&<p className="pf-muted">Complete every item above to publish. Editing price fields needs price verification again.</p>}
    </section>
    <section className="pf-panel">
     <div className="pf-panel-head"><h2>Price breakdown</h2><small>live estimate</small></div>
     <dl className="pf-breakdown">{priceRows.map(([label,value,weight])=><div key={label} className={weight||''}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
     <div className="pf-total"><span>Total incl. GST</span><strong>{previews.totalPreview}</strong></div>
     <p className="pf-muted">The final price is calculated on the server when you save.</p>
    </section>
   </aside>
  </form>
 </main>;
}
function Field({label,hint,required,wide,group,children}){const Tag=group?'div':'label';return <Tag className={`pf-field ${wide?'wide':''}`} {...(group?{role:'group','aria-label':label}:{})}><span className="pf-label">{label}{required&&<b aria-hidden="true"> *</b>}</span>{children}{hint&&<small className="pf-hint">{hint}</small>}</Tag>}
export function ProductManagementPage(){return <ProductList/>}
export function ProductFormPage(){const { id } = useParams(); return <ProductForm key={id}/> }

export function ProductDetailsPage(){const {id}=useParams();const {hasPermission}=useAuth();const [product,setProduct]=useState(null),[error,setError]=useState('');useEffect(()=>{api.get(`/products/admin/${id}`).then(r=>setProduct(r.data.data)).catch(e=>setError(apiError(e)))},[id]);if(error)return <main className="admin-page"><PageHeader title="Product Details"/><ErrorState message={error}/></main>;if(!product)return <main className="admin-page"><PageHeader title="Product Details"/><LoadingState/></main>;return <main className="admin-page"><PageHeader title="Product Details" subtitle={`${product.name} · ${product.sku} · ${product.status} · ${product.verification} / price ${product.priceVerification}`}>{hasPermission('product.update')&&<Link className="button" to={`/admin/product/edit/${id}`}>Edit Product</Link>}</PageHeader><FormCard title={product.name}><dl className="product-details">{[['Category',product.category?.name],['Brand',product.brand?.name],['Slug',product.slug],['Selling price',product.priceVerification==='verified'?`₹${money(product.pricePaise)}`:'Unavailable'],['Gold Karat',product.goldKarat],['Gold Weight (g)',decimalValue(product.goldWeightG)],['Diamond Weight (ct)',decimalValue(product.diamondWeightCt)],['Active',product.isActive?'Yes':'No']].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value??'—'}</dd></div>)}</dl>{product.descriptionHtml&&<div><h3>Description</h3><div>{product.descriptionHtml.replace(/<[^>]*>/g,' ')}</div></div>}</FormCard></main>}
