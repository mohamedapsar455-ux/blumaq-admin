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
const qualityKey=value=>String(value||'').toUpperCase().replace(/[^A-Z0-9]/g,'');
function pickDiamondRate(rates,product){const byKey=new Map(rates.map(rate=>[qualityKey(rate.quality),rate]));const wanted=[`${product.color||''}${product.clarity||''}`,`${product.clarity||''}${product.color||''}`,'EF-VVS'].map(qualityKey).filter(Boolean);return wanted.map(key=>byKey.get(key)).find(Boolean)||rates[0]||null}
function normalizeProduct(product){const value={...product};for(const key of ['goldWeightG','goldRatePerG','totalGramWeight','diamondCarat','diamondRatePerCt','diamondWeightCt','netWeightG'])value[key]=decimalValue(value[key]);value.priceChart=(value.priceChart||[]).map(row=>({...row,weightG:decimalValue(row.weightG)}));value.category=value.category?._id||value.category;value.brand=value.brand?._id||value.brand;value.images=(value.images||[]).map(image=>({...image,asset:image.asset?._id||image.asset}));value.thumbnail=value.thumbnail?._id||value.thumbnail;value.metaImage=value.metaImage?._id||value.metaImage;return value}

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

const GROUPS = [
  ['Basic Information',[['name','Product Name','text'],['descriptionHtml','Description (EN)','textarea'],['shortDescription','Short Description','textarea']]],
  ['General Information',[['sku','Product Code / SKU','text'],['category','Category','category'],['brand','Brand','brand'],['tags','Tags (choose any number)','tags']]],
  ['Gold Details',[['goldKarat','Gold Karat','number'],['grossWeightG','Gross Weight (g) · F','decimal'],['goldWeightG','Gold Weight (g) · legacy products','decimal']]],
  ['Diamond Details',[['diamondWeightCt','Total Diamond Weight (ct) · H','decimal'],['diamondPcs','Diamond Pieces','number']]],
  ['Jewellery Specifications',[['metalLabel','Metal Label','text'],['metalColour','Metal Colour','select-metal'],['metalPurity','Metal Purity','text'],['netWeightG','Net Weight (g) · G = F − H/5','computed'],['clarity','Clarity','text'],['color','Colour','text']]],
  ['Price Calculation Inputs',[['wastagePercent','Wastage (%) · K','number'],['wastagePreview','Calculated wastage (₹)','computed-currency'],['makingChargePerG','Making charge rate (₹/g) · L','decimal'],['makingChargesPreview','Calculated making charges (₹)','computed-currency'],['valueAddedPreview','Value added (₹) · M = K + L','computed-currency'],['goldValuePreview','Gold value (₹) · N = (gold rate + M) × G','computed-currency'],['diamondRatePreview','Diamond rate (₹/ct) · O · from Gold & Diamond Rates','computed-currency'],['diamondValuePreview','Diamond value (₹) · P = O × H','computed-currency'],['subtotalPreview','Sub total (₹) · Q = N + P','computed-currency'],['totalPreview','Total incl. GST (₹) · U = Q + tax','computed-currency'],['compareAtPaise','Original price / compare-at (₹)','currency-compare']]],
  ['Commercial Configuration',[['taxPercent','Tax Percentage','number'],['discount.value','Discount Value (₹ or %)','number'],['discount.type','Discount Type','select'],['minOrderQty','Minimum Order Quantity','number'],['shippingCostPaise','Shipping Cost (paise)','paise'],['shippingMultiplyQty','Shipping Cost Multiply With Quantity','boolean'],['priceOverridePaise','Manual price override (₹; used when no chart is configured)','currency']]],
  ['SEO',[['metaTitle','Meta Title','text'],['metaDescription','Meta Description','textarea'],['youtubeUrl','YouTube Video Link','url']]],
];
// Multi-select for product tags: a product can carry any number of tags (unlike its single category).
function TagPicker({options,value,onChange}){
 const selected=new Set(value);
 const toggle=name=>onChange(selected.has(name)?value.filter(v=>v!==name):[...value,name]);
 if(!options.length)return <span className="product-tag-empty">No tags yet. Create them under Product Management → Tags.</span>;
 return <span className="product-tag-picker" role="group" aria-label="Tags">{options.map(tag=><button type="button" key={tag._id} aria-pressed={selected.has(tag.name)} className={selected.has(tag.name)?'on':''} onClick={()=>toggle(tag.name)}>{tag.name}</button>)}</span>;
}
function setPath(obj,path,value){const out={...obj};const [a,b]=path.split('.');if(b)out[a]={...(obj[a]||{}),[b]:value};else out[a]=value;return out}
function ProductForm(){
 const {id}=useParams();const navigate=useNavigate();const {hasPermission}=useAuth();const editing=Boolean(id);
 const [data,setData]=useState({name:'',category:'',sku:'',taxPercent:3,wastagePercent:15,makingChargePerG:1500,diamondRatePerCt:75000,minOrderQty:1,shippingCostPaise:0,shippingMultiplyQty:false});const [options,setOptions]=useState({categories:[],brands:[],tags:[]});const [loading,setLoading]=useState(true),[saving,setSaving]=useState(false),[error,setError]=useState(''),[feedback,setFeedback]=useState(''),[assets,setAssets]=useState([]);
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
     setData(editing ? normalizeProduct(detail.data.data) : { sku: detail.data.data.sku, taxPercent: 3, wastagePercent: 15, makingChargePerG: 1500, diamondRatePerCt: 75000, minOrderQty: 1, shippingCostPaise: 0, shippingMultiplyQty: false });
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
 const update=(field,value)=>setData(d=>{const next=setPath(d,field,value);if(field==='grossWeightG'||field==='diamondWeightCt'){const gross=Number(next.grossWeightG||0),diamond=Number(next.diamondWeightCt||0),net=gross>0?gross-diamond/5:0;next.netWeightG=net>0?net.toFixed(6).replace(/0+$/,'').replace(/\.$/,''):'';if(gross>0)next.goldWeightG=net>0?next.netWeightG:''}return next});
 const computedNetWeightG=Number(data.grossWeightG||0)-Number(data.diamondWeightCt||0)/5;
 const pricePreviewWeightG=Number(data.netWeightG|| (computedNetWeightG>0?computedNetWeightG:data.goldWeightG)||0);
 const selectedGoldRate=Number(centralGoldRates[Number(data.goldKarat)||18]?.ratePerG||0);
 const calculatedWastage=selectedGoldRate>0&&pricePreviewWeightG>0?pricePreviewWeightG*selectedGoldRate*Number(data.wastagePercent||0)/100:null;
 const calculatedMakingCharges=pricePreviewWeightG>0?pricePreviewWeightG*Number(data.makingChargePerG||0):0;
 // Mirrors the backend formula (product-pricing.service.js); the saved price always comes from the backend.
 const centralDiamondRate=pickDiamondRate(centralDiamondRates,data);
 const previewCarats=Number(data.diamondWeightCt||0);
 const calculatedValueAdded=calculatedWastage==null?null:calculatedWastage+calculatedMakingCharges;
 const calculatedGoldValue=calculatedValueAdded==null||!(pricePreviewWeightG>0)?null:(selectedGoldRate+calculatedValueAdded)*pricePreviewWeightG;
 const calculatedDiamondValue=previewCarats>0?(centralDiamondRate?previewCarats*Number(centralDiamondRate.ratePerCt):null):0;
 const calculatedSubtotal=calculatedGoldValue==null||calculatedDiamondValue==null?null:calculatedGoldValue+calculatedDiamondValue;
 const calculatedTotal=calculatedSubtotal==null?null:calculatedSubtotal*(1+Number(data.taxPercent??3)/100);
 const rupees=value=>value==null?null:`₹${money(Math.round(value*100))}`;
 const previews={wastagePreview:calculatedWastage==null?'Current gold rate unavailable':rupees(calculatedWastage),makingChargesPreview:rupees(calculatedMakingCharges),valueAddedPreview:rupees(calculatedValueAdded)??'Current gold rate unavailable',goldValuePreview:rupees(calculatedGoldValue)??'Needs gross weight and gold rate',diamondRatePreview:centralDiamondRate?`₹${Number(centralDiamondRate.ratePerCt).toLocaleString('en-IN')}/ct (${centralDiamondRate.quality})`:'No diamond rate set',diamondValuePreview:rupees(calculatedDiamondValue)??'No diamond rate set',subtotalPreview:rupees(calculatedSubtotal)??'—',totalPreview:rupees(calculatedTotal)??'—'};
 const updateChartRow=(index,field,value)=>setData(d=>({...d,priceChart:(d.priceChart||[]).map((row,i)=>i===index?{...row,[field]:value}:row)}));
 const addChartRow=(kind='charge')=>setData(d=>({...d,priceChart:[...(d.priceChart||[]),{component:kind==='gold'?'Gold':'',kind,...(kind==='gold'?{weightG:''}:{valuePaise:0})}]}));
 const upload=async(e)=>{for(const file of Array.from(e.target.files||[])){try{const response=await api.post('/assets/admin/upload',file,{headers:{'Content-Type':'application/octet-stream','X-Asset-Type':'product_image','X-Asset-Filename':encodeURIComponent(file.name)}});const asset=response.data.data;setAssets(a=>[asset,...a.filter(x=>x._id!==asset._id)]);setData(d=>({...d,images:[...(d.images||[]),{asset:asset._id,order:(d.images||[]).length,alt:''}]}))}catch(err){setFeedback(apiError(err))}}e.target.value=''};
 const save=async(e)=>{e.preventDefault();setSaving(true);setFeedback('');try{const fields=['name','descriptionHtml','shortDescription','category','brand','tags','isBridal','metalLabel','metalColour','goldKarat','grossWeightG','goldWeightG','diamondWeightCt','diamondRatePerCt','diamondPcs','clarity','color','metalPurity','netWeightG','wastagePercent','makingChargePerG','taxPercent','discount','minOrderQty','shippingCostPaise','shippingMultiplyQty','priceOverridePaise','compareAtPaise','images','thumbnail','youtubeUrl','metaTitle','metaDescription','metaImage','priceChart'];if(!editing)fields.push('sku');const blankDecimals=['grossWeightG','goldWeightG','diamondWeightCt','diamondRatePerCt','netWeightG','makingChargePerG'];const payload=Object.fromEntries(fields.filter(k=>data[k]!==undefined&&!(blankDecimals.includes(k)&&data[k]==='')).map(k=>[k,data[k]]));if(editing)payload.version=data.__v;if(!editing){const result=await api.post('/products',payload);setFeedback('Draft saved. Product and price verification remain pending.');navigate(`/admin/product/edit/${result.data.data._id}`,{replace:true})}else{const result=await api.put(`/products/${id}`,payload);setData(normalizeProduct(result.data.data));setFeedback('Draft changes saved. Any changed product/pricing values require verification again.')}}catch(err){setFeedback(apiError(err))}finally{setSaving(false)}};
 const action=async(path,body)=>{setFeedback('');try{let current=data;if(path==='publish'){const fields=['name','descriptionHtml','shortDescription','category','brand','tags','isBridal','metalLabel','metalColour','goldKarat','grossWeightG','goldWeightG','diamondWeightCt','diamondRatePerCt','diamondPcs','clarity','color','metalPurity','netWeightG','wastagePercent','makingChargePerG','taxPercent','discount','minOrderQty','shippingCostPaise','shippingMultiplyQty','priceOverridePaise','compareAtPaise','images','thumbnail','youtubeUrl','metaTitle','metaDescription','metaImage','priceChart'];const blankDecimals=['grossWeightG','goldWeightG','diamondWeightCt','diamondRatePerCt','netWeightG','makingChargePerG'];const payload=Object.fromEntries(fields.filter(k=>data[k]!==undefined&&!(blankDecimals.includes(k)&&data[k]==='')).map(k=>[k,data[k]]));payload.version=data.__v;const saved=await api.put(`/products/${id}`,payload);current=normalizeProduct(saved.data.data);setData(current)}const r=await api.post(`/products/${id}/${path}`,{...body,version:current.__v});setData(normalizeProduct(r.data.data));setFeedback(path==='publish'?'Product published.':'Product updated.')}catch(e){setFeedback(apiError(e))}};
 if(loading)return <main className="admin-page"><PageHeader title={editing?'Edit Product':'Add New Product'}/><LoadingState/></main>;if(error)return <main className="admin-page"><PageHeader title={editing?'Edit Product':'Add New Product'}/><ErrorState message={error}/></main>;
 return <main className="admin-page product-form"><PageHeader title={editing?'Edit Product':'Add New Product'} subtitle={editing?`SKU ${data.sku} · ${data.status} · ${data.verification} / price ${data.priceVerification}`:'New products are saved as drafts; verification is a separate step.'}/><form onSubmit={save}>
 {GROUPS.map(([title,fields])=><FormCard key={title} title={title}><div className="product-form-grid">{fields.map(([field,label,type])=><label key={field}>{label}{type==='textarea'?<textarea value={data[field]||''} onChange={e=>update(field,e.target.value)}/>:type==='category'?<select required value={data.category||''} onChange={e=>update(field,e.target.value)}><option value="">Select category</option>{options.categories.map(c=><option key={c._id} value={c._id}>{c.name}</option>)}</select>:type==='tags'?<TagPicker options={options.tags||[]} value={data.tags||[]} onChange={value=>update('tags',value)}/>:type==='brand'?<select value={data.brand||''} onChange={e=>update(field,e.target.value)}><option value="">No brand</option>{options.brands.map(b=><option key={b._id} value={b._id}>{b.name}</option>)}</select>:type==='select'?<select value={data.discount?.type||''} onChange={e=>update(field,e.target.value)}><option value="">Choose type</option><option value="flat">Flat</option><option value="percentage">Percentage</option></select>:type==='select-metal'?<select value={data.metalColour||''} onChange={e=>update('metalColour',e.target.value)}><option value="">Choose colour</option><option value="yellow">Yellow</option><option value="rose">Rose</option><option value="white">White</option></select>:type==='boolean'?<input type="checkbox" checked={Boolean(data[field])} onChange={e=>update(field,e.target.checked)}/>:type==='computed'?<input type="number" value={data.netWeightG||''} readOnly aria-label="Calculated net weight in grams"/>:type==='computed-currency'?<input type="text" value={previews[field]??''} readOnly aria-label={`Calculated ${label.toLowerCase()}`}/>:<span className="product-input-row"><input required={field==='name'} type={type==='url'?'url':type==='text'?'text':'number'} min={type==='number'||type==='paise'||type.startsWith('decimal')||type.startsWith('currency')?'0':undefined} step={type==='decimal'?'0.000001':type==='number'||type==='paise'?'1':type.startsWith('currency')?'0.01':'any'} value={field==='sku'?data[field]||'':type==='currency'?(data.priceOverridePaise??data.pricePaise)==null?'':Number(data.priceOverridePaise??data.pricePaise)/100:type==='currency-compare'?(data.compareAtPaise==null?'':Number(data.compareAtPaise)/100):data[field]??''} readOnly={field==='sku'&&editing} onChange={e=>update(field,type==='text'||type==='url'?e.target.value:type==='decimal'?e.target.value:type.startsWith('currency')?Math.round(Number(e.target.value||0)*100):Number(e.target.value))}/>{field==='sku'&&!editing&&<button type="button" className="button secondary" onClick={async()=>{try{const r=await api.get('/products/admin/sku');update('sku',r.data.data.sku)}catch(err){setFeedback(apiError(err))}}}>Generate Code</button>}</span>}</label>)}</div></FormCard>)}
 <FormCard title="Product Price Chart"><p>Current central gold rates: {centralGoldRates[18]?`18 KT ₹${Number(centralGoldRates[18].ratePerG).toLocaleString('en-IN')}/g`:'18 KT rate unavailable'} · {centralGoldRates[22]?`22 KT ₹${Number(centralGoldRates[22].ratePerG).toLocaleString('en-IN')}/g`:'22 KT rate unavailable'}. These rates are managed under Gold & Diamond Rates. Gold amounts are calculated from product weight and the selected rate; you do not enter a separate 22 KT amount.</p><p>When Gross Weight is filled in, the price is calculated automatically on save from the formula above (gold and diamond rates from Gold & Diamond Rates, 3% GST) and the rows below are not used. Without a gross weight, set Gold Weight (g) in Gold Details, then add charge or discount rows below. Gold is calculated automatically for both 18 KT and 22 KT. GST is 3% after discount.</p><div className="product-form-actions"><button type="button" className="button secondary" onClick={()=>addChartRow('gold')}>Add Gold Row</button><button type="button" className="button secondary" onClick={()=>addChartRow('charge')}>Add Charge</button><button type="button" className="button secondary" onClick={()=>addChartRow('discount')}>Add Discount</button></div>{(data.priceChart||[]).map((row,index)=><div className="product-form-grid" key={`chart-${index}`}><label>Component<input value={row.component||''} maxLength={100} onChange={e=>updateChartRow(index,'component',e.target.value)}/></label><label>Type<select value={row.kind||'charge'} onChange={e=>updateChartRow(index,'kind',e.target.value)}><option value="gold">Gold (rate × weight)</option><option value="charge">Charge</option><option value="discount">Discount</option></select></label>{row.kind==='gold'?<label>Gold weight (g)<input type="number" min="0" step="0.000001" value={decimalValue(row.weightG)||''} onChange={e=>updateChartRow(index,'weightG',e.target.value)}/></label>:<label>Amount (₹)<input type="number" min="0" step="0.01" value={Number(row.valuePaise||0)/100} onChange={e=>updateChartRow(index,'valuePaise',Math.round(Number(e.target.value||0)*100))}/></label>}<button type="button" className="button secondary" onClick={()=>setData(d=>({...d,priceChart:(d.priceChart||[]).filter((_,i)=>i!==index)}))}>Remove row</button></div>)}<p>Sub Total − Discount + 3% GST = Grand Total. Enter gold weight above or add a Gold row to enable live 18 KT / 22 KT quotes.</p></FormCard>
 <FormCard title="Product Images (1:1 reference)" >{mediaStatus === 'loading' && <p role="status">Loading images...</p>}{mediaStatus === 'error' && <p role="alert">Image library unavailable. Reload to try again.</p>}<label>Upload product images<input disabled={mediaStatus === 'loading'} type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={upload}/></label><div className="product-media-grid">{(data.images||[]).map((image,index)=>{const asset=assets.find(a=>a._id===image.asset);return <div key={`${image.asset}-${index}`}><img src={asset?src(asset):`${api.defaults.baseURL}/assets/${image.asset}/s`} alt={image.alt||''}/><input aria-label={`Image alt text ${index+1}`} value={image.alt||''} onChange={e=>setData(d=>({...d,images:d.images.map((im,i)=>i===index?{...im,alt:e.target.value}:im)}))}/><button type="button" className="button secondary" onClick={()=>setData(d=>({...d,images:d.images.filter((_,i)=>i!==index).map((im,i)=>({...im,order:i}))}))}>Remove</button>{index>0&&<button type="button" className="button secondary" onClick={()=>setData(d=>{const a=[...d.images];[a[index-1],a[index]]=[a[index],a[index-1]];return {...d,images:a.map((im,i)=>({...im,order:i}))}})}>Move up</button>}</div>})}</div><label>Thumbnail<select disabled={mediaStatus === 'loading'} value={data.thumbnail||''} onChange={e=>update('thumbnail',e.target.value)}><option value="">Choose thumbnail</option>{assets.filter(a=>['product_image','product_thumbnail'].includes(a.assetType)).map(a=><option key={a._id} value={a._id}>{a.filename}</option>)}</select></label><label>Meta Image<select disabled={mediaStatus === 'loading'} value={data.metaImage||''} onChange={e=>update('metaImage',e.target.value)}><option value="">Choose meta image</option>{assets.filter(a=>a.mimeType?.startsWith('image/')).map(a=><option key={a._id} value={a._id}>{a.filename}</option>)}</select></label></FormCard>
 <FormCard title="Product State"><p>Chart and component edits reset price verification. Approving a configured chart stores the current-rate total for the product’s default gold karat; the storefront refreshes the quote when shoppers switch between 18 KT and 22 KT. A manual price override is used only when no itemized chart is configured.</p>{editing&&<><p>Current selling price: {Number.isInteger(data.pricePaise)&&data.pricePaise>0?`₹${money(data.pricePaise)}`:'Not set'} · {data.priceVerification}</p>{hasPermission('product.verify')&&<button type="button" className="button secondary" onClick={()=>action('verification',{kind:'product',verified:data.verification!=='verified'})}>Toggle product verification</button>}{hasPermission('product.price_approve')&&<button type="button" className="button secondary" onClick={()=>action('verification',{kind:'price',verified:data.priceVerification!=='verified'})}>Toggle price verification</button>}{hasPermission('product.publish')&&<button type="button" className="button" onClick={()=>action('publish',{})}>Publish</button>}</>}</FormCard>
 {feedback&&<p role="status">{feedback}</p>}<div className="product-form-actions"><button type="submit" className="button" disabled={saving}>{saving?'Saving…':'Save Draft'}</button><Link className="button secondary" to="/admin/product/list/in_house">Cancel</Link></div></form></main>;
}

export function ProductManagementPage(){return <ProductList/>}
export function ProductFormPage(){const { id } = useParams(); return <ProductForm key={id}/> }

export function ProductDetailsPage(){const {id}=useParams();const {hasPermission}=useAuth();const [product,setProduct]=useState(null),[error,setError]=useState('');useEffect(()=>{api.get(`/products/admin/${id}`).then(r=>setProduct(r.data.data)).catch(e=>setError(apiError(e)))},[id]);if(error)return <main className="admin-page"><PageHeader title="Product Details"/><ErrorState message={error}/></main>;if(!product)return <main className="admin-page"><PageHeader title="Product Details"/><LoadingState/></main>;return <main className="admin-page"><PageHeader title="Product Details" subtitle={`${product.name} · ${product.sku} · ${product.status} · ${product.verification} / price ${product.priceVerification}`}>{hasPermission('product.update')&&<Link className="button" to={`/admin/product/edit/${id}`}>Edit Product</Link>}</PageHeader><FormCard title={product.name}><dl className="product-details">{[['Category',product.category?.name],['Brand',product.brand?.name],['Slug',product.slug],['Selling price',product.priceVerification==='verified'?`₹${money(product.pricePaise)}`:'Unavailable'],['Gold Karat',product.goldKarat],['Gold Weight (g)',decimalValue(product.goldWeightG)],['Diamond Weight (ct)',decimalValue(product.diamondWeightCt)],['Active',product.isActive?'Yes':'No']].map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value??'—'}</dd></div>)}</dl>{product.descriptionHtml&&<div><h3>Description</h3><div>{product.descriptionHtml.replace(/<[^>]*>/g,' ')}</div></div>}</FormCard></main>}
