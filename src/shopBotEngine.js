
const input = $('Code - Extract Telegram Input').first().json;
const ctx = $('Postgres - Read Context').first()?.json || {};
const businessInfo = $('Code - Extract Active Sheet').first().json.businessInfo || {};
const rows = items.map(i => i.json);

function get(row, names, idx, def='') { for (const n of names) if (row[n] !== undefined && row[n] !== null && String(row[n]).trim() !== '') return row[n]; return Object.values(row)[idx] ?? def; }
function norm(v){ return String(v ?? '').trim(); }
function yes(v){ return ['بله','yes','true','1','y'].includes(norm(v).toLowerCase()); }
function splitList(v){ return norm(v).split(/[,،|]/).map(x=>x.trim()).filter(Boolean); }
function num(v){ const m=String(v ?? '').replace(/,/g,'').match(/[0-9]+(\.[0-9]+)?/); return m ? Number(m[0]) : 0; }
function uniq(arr){ return [...new Set(arr.filter(Boolean))]; }
function sql(v){ return String(v ?? '').replace(/'/g,"''"); }
function rowsOf(buttons, per=2){ const out=[]; for(let i=0;i<buttons.length;i+=per) out.push(buttons.slice(i,i+per)); return out; }
function setting(keys, def='') { for (const k of keys) if (businessInfo[k] !== undefined && businessInfo[k] !== '') return businessInfo[k]; return def; }
function money(n){ return Number(n || 0).toLocaleString('fa-IR'); }
function safeText(s){ return String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

const storeName = setting(['نام فروشگاه','store_name','فروشگاه'], 'فروشگاه');
const supportChatId = String(setting(['support_chat_id','شناسه پشتیبانی','چت آیدی پشتیبانی'], '') || '').trim();
const cardNumber = setting(['شماره کارت','card_number'], 'PUT_CARD_NUMBER_IN_SHEET');
const cardHolder = setting(['صاحب کارت','card_holder'], 'PUT_CARD_HOLDER_IN_SHEET');
const websiteUrl = setting(['website_checkout_url','لینک پرداخت سایت','آدرس سایت'], '');
const reservationMinutes = Number(setting(['reservation_minutes','مدت رزرو'], 30)) || 30;
const currency = setting(['currency','واحد پول'], 'تومان');
const maxProducts = Number(setting(['max_products_per_list','حداکثر نمایش محصول'], 12)) || 12;

let catalog = rows.map((row, idx) => {
  const image1 = norm(get(row,['image','image_1','تصویر'],8));
  const imgs = [image1, norm(get(row,['image_2','تصویر ۲'],9)), norm(get(row,['image_3','تصویر ۳'],10)), norm(get(row,['image_4','تصویر ۴'],11))].filter(Boolean);
  return {
    category: norm(get(row,['category','دسته','دسته‌بندی'],0)) || 'سایر',
    subcategory: norm(get(row,['subcategory','زیر دسته','زیرشاخه'],1)) || 'سایر',
    product_key: norm(get(row,['product_key','sku','کد محصول'],2)) || 'p'+idx,
    name: norm(get(row,['name','نام محصول','محصول / خدمت','محصول'],3)),
    description: norm(get(row,['description','توضیحات'],4)),
    priceText: norm(get(row,['price','قیمت'],5)),
    price: num(get(row,['price','قیمت'],5)),
    available: norm(get(row,['available','موجودی','فعال'],6)) || 'بله',
    order: Number(get(row,['order','ترتیب'],7,999)) || 999,
    image: image1,
    images: imgs,
    sizes: splitList(get(row,['sizes','سایزها','سایز'],12)),
    colors: splitList(get(row,['colors','رنگ‌ها','رنگ'],13)),
    product_url: norm(get(row,['product_url','لینک محصول'],14)),
    is_new: yes(get(row,['is_new','جدید'],15)),
    is_bestseller: yes(get(row,['is_bestseller','پرفروش'],16)),
    stock: Number(get(row,['stock','موجودی عددی'],17,0)) || 0
  };
}).filter(p => p.name && !['خیر','نه','ناموجود','0','false'].includes(p.available.toLowerCase())).sort((a,b)=>a.order-b.order);

const categories = uniq(catalog.map(p=>p.category));
const state = ctx.state || {};
const cartItems = Array.isArray(ctx.cart_items) ? ctx.cart_items : [];
const orders = Array.isArray(ctx.orders) ? ctx.orders : [];
const favorites = Array.isArray(ctx.favorites) ? ctx.favorites : [];
let queries = [
  `UPDATE orders SET status='expired', updated_at=NOW() WHERE status IN ('pending_payment','pending_review') AND reserved_until < NOW();`,
  `UPDATE carts SET status='expired', updated_at=NOW() WHERE status IN ('open','pending_payment') AND reserved_until IS NOT NULL AND reserved_until < NOW();`
];
let messages = [];

function send(chat_id, text, keyboard=null) { const body={chat_id:String(chat_id), text, parse_mode:'HTML'}; if(keyboard) body.reply_markup=keyboard; messages.push({method:'sendMessage', body}); }
function sendPhoto(chat_id, file_or_url, caption, keyboard=null){ const body={chat_id:String(chat_id), photo:file_or_url, caption, parse_mode:'HTML'}; if(keyboard) body.reply_markup=keyboard; messages.push({method:'sendPhoto', body}); }
function sendProduct(p, keyboard=null){
  const caption = `👕 <b>${safeText(p.name)}</b>\n${p.description ? safeText(p.description)+'\n' : ''}${p.priceText ? '💰 قیمت: '+safeText(p.priceText)+' '+currency+'\n' : ''}${p.sizes.length?'📏 سایزها: '+safeText(p.sizes.join('، '))+'\n':''}${p.colors.length?'🎨 رنگ‌ها: '+safeText(p.colors.join('، '))+'\n':''}`;
  if (p.image) sendPhoto(input.chatId, p.image, caption, keyboard); else send(input.chatId, caption, keyboard);
}
function stateSql(level, pending='') { queries.push(`INSERT INTO bot_users(chat_id, first_name, username, updated_at) VALUES ('${sql(input.chatId)}','${sql(input.from.first_name || '')}','${sql(input.from.username || '')}',NOW()) ON CONFLICT(chat_id) DO UPDATE SET first_name=EXCLUDED.first_name, username=EXCLUDED.username, updated_at=NOW();`); queries.push(`INSERT INTO chat_state(chat_id,current_level,pending_order_no,updated_at) VALUES ('${sql(input.chatId)}','${sql(level)}','${sql(pending)}',NOW()) ON CONFLICT(chat_id) DO UPDATE SET current_level=EXCLUDED.current_level, pending_order_no=EXCLUDED.pending_order_no, updated_at=NOW();`); }

function mainMenu(){ return {inline_keyboard:[[ {text:'🛍 خرید', callback_data:'buy'}, {text:'📦 پیگیری سفارش', callback_data:'track'} ],[ {text:'🔥 پرفروش‌ها', callback_data:'best'}, {text:'🆕 جدیدترین‌ها', callback_data:'new'} ],[ {text:'❤️ علاقه‌مندی‌ها', callback_data:'fav'} ]]}; }
function categoryMenu(){ return {inline_keyboard:[[{text:'📋 همه محصولات',callback_data:'all'}],...rowsOf(categories.map((c,i)=>({text:c,callback_data:`cat:${i}`})),2),[{text:'🧺 مشاهده سبد',callback_data:'cart'},{text:'🏠 منوی اصلی',callback_data:'home'}]]}; }
function subMenu(ci){ const cat=categories[ci]; const subs=uniq(catalog.filter(p=>p.category===cat).map(p=>p.subcategory)); return {subs, keyboard:{inline_keyboard:[[{text:`📋 همه محصولات ${cat}`,callback_data:`allcat:${ci}`}],...subs.map((s,i)=>[{text:s,callback_data:`sub:${ci}:${i}`}]),[{text:'⬅️ دسته‌ها',callback_data:'buy'}]]}}; }
function productMenu(ci,si){ const {subs}=subMenu(ci); const cat=categories[ci]; const sub=subs[si]; const products=catalog.filter(p=>p.category===cat && p.subcategory===sub); return {products, keyboard:{inline_keyboard:[[{text:`📋 همه محصولات ${sub}`,callback_data:`allsub:${ci}:${si}`}],...products.map((p,i)=>[{text:`${p.name}${p.priceText ? ' — '+p.priceText : ''}`, callback_data:`prd:${ci}:${si}:${i}`}]),[{text:'⬅️ زیرشاخه‌ها',callback_data:`cat:${ci}`}],[{text:'🧺 سبد',callback_data:'cart'}]]}}; }
function productSelectionKeyboard(p, ci, si, pi){
  let keyboard=[];
  if(p.sizes.length) keyboard.push([{text:'📏 همه سایزها / فرقی ندارد',callback_data:`sz:${ci}:${si}:${pi}:x`}], ...rowsOf(p.sizes.map((s,i)=>({text:`سایز ${s}`,callback_data:`sz:${ci}:${si}:${pi}:${i}`})),3));
  else if(p.colors.length) keyboard.push([{text:'🎨 همه رنگ‌ها / فرقی ندارد',callback_data:`ad:${ci}:${si}:${pi}:x:x`}], ...rowsOf(p.colors.map((c,i)=>({text:`رنگ ${c}`,callback_data:`ad:${ci}:${si}:${pi}:x:${i}`})),2));
  else keyboard.push([{text:'➕ افزودن به سبد',callback_data:`ad:${ci}:${si}:${pi}:x:x`}]);
  keyboard.push([{text:'❤️ علاقه‌مندی', callback_data:`favadd:${p.product_key}`}]);
  if(p.product_url) keyboard.push([{text:'🌐 مشاهده در سایت', url:p.product_url}]);
  keyboard.push([{text:'⬅️ محصولات',callback_data:`sub:${ci}:${si}`},{text:'🧺 سبد',callback_data:'cart'}]);
  return {inline_keyboard:keyboard};
}
function cartText(){ if(!cartItems.length) return 'سبد خرید شما خالی است.'; const lines=cartItems.map((it,i)=>`${i+1}) ${safeText(it.product_name)}${it.size?` / سایز ${safeText(it.size)}`:''}${it.color?` / رنگ ${safeText(it.color)}`:''} × ${it.qty} — ${money(it.unit_price)}`); const total=cartItems.reduce((s,it)=>s+Number(it.unit_price||0)*Number(it.qty||1),0); return `🧺 سبد خرید شما:\n\n${lines.join('\n')}\n\nجمع: ${money(total)} ${currency}\n⏳ رزرو پس از ثبت سفارش ${reservationMinutes} دقیقه اعتبار دارد.`; }
function cartKeyboard(){ return {inline_keyboard:[[ {text:'➕ ادامه خرید',callback_data:'buy'}, {text:'✅ ثبت سفارش',callback_data:'checkout'} ],[{text:'🗑 خالی کردن سبد',callback_data:'clearcart'}],[{text:'🏠 منوی اصلی',callback_data:'home'}]]}; }
function addItem(p,size='',color=''){ queries.push(`INSERT INTO carts(chat_id,status,reserved_until) SELECT '${sql(input.chatId)}','open',NOW()+INTERVAL '${reservationMinutes} minutes' WHERE NOT EXISTS (SELECT 1 FROM carts WHERE chat_id='${sql(input.chatId)}' AND status='open');`); queries.push(`INSERT INTO cart_items(cart_id,product_key,product_name,category,subcategory,size,color,qty,unit_price) SELECT id,'${sql(p.product_key)}','${sql(p.name)}','${sql(p.category)}','${sql(p.subcategory)}','${sql(size)}','${sql(color)}',1,${p.price||0} FROM carts WHERE chat_id='${sql(input.chatId)}' AND status='open' ORDER BY created_at DESC LIMIT 1;`); send(input.chatId, `✅ ${safeText(p.name)}${size?' / سایز '+safeText(size):' / همه سایزها'}${color?' / رنگ '+safeText(color):' / همه رنگ‌ها'} به سبد اضافه شد.`, {inline_keyboard:[[ {text:'🧺 مشاهده سبد',callback_data:'cart'}, {text:'➕ ادامه خرید',callback_data:'buy'} ]]}); }
function listProducts(title, list){ const arr=list.slice(0,maxProducts); if(!arr.length){ send(input.chatId,'محصولی برای نمایش وجود ندارد.',mainMenu()); return; } send(input.chatId, `${title}\n${arr.length} محصول نمایش داده می‌شود:`, {inline_keyboard:[[ {text:'🧺 سبد خرید', callback_data:'cart'}, {text:'🏠 منوی اصلی', callback_data:'home'} ]]}); arr.forEach(p => { const ci=categories.indexOf(p.category); const subs=subMenu(ci).subs; const si=subs.indexOf(p.subcategory); const products=productMenu(ci,si).products; const pi=products.findIndex(x=>x.product_key===p.product_key); const kb={inline_keyboard:[[ {text:'انتخاب محصول',callback_data:`prd:${ci}:${si}:${pi}`}, {text:'❤️ علاقه‌مندی',callback_data:`favadd:${p.product_key}`} ]]}; sendProduct(p,kb); }); }
function findProductByKey(key){ return catalog.find(p=>p.product_key===key); }

const cb=input.callbackData||''; const txt=String(input.text||'').trim();
if (cb.startsWith('ap:') || cb.startsWith('rj:')) { const [act, orderNo, customerChat]=cb.split(':'); const ok=act==='ap'; queries.push(`UPDATE orders SET status='${ok?'paid':'rejected'}', updated_at=NOW() WHERE order_no='${sql(orderNo)}';`); queries.push(`UPDATE payments SET status='${ok?'approved':'rejected'}', reviewed_at=NOW() WHERE order_no='${sql(orderNo)}';`); send(input.chatId, `${ok?'✅':'❌'} سفارش ${orderNo} ${ok?'تایید':'رد'} شد.`); send(customerChat, ok?`✅ پرداخت شما تایید شد.\nشماره سفارش: <b>${orderNo}</b>`:`❌ رسید سفارش <b>${orderNo}</b> تایید نشد.`); }
else if (input.inputType==='photo' && state.current_level==='waiting_receipt' && state.pending_order_no) { const orderNo=state.pending_order_no; queries.push(`INSERT INTO payments(order_no, chat_id, telegram_file_id, status) VALUES ('${sql(orderNo)}','${sql(input.chatId)}','${sql(input.photoFileId)}','pending_review');`); queries.push(`UPDATE orders SET status='pending_review', updated_at=NOW() WHERE order_no='${sql(orderNo)}';`); stateSql('receipt_sent', orderNo); send(input.chatId, `رسید دریافت شد ✅\nشماره سفارش: <b>${orderNo}</b>`); if(supportChatId) sendPhoto(supportChatId,input.photoFileId,`🧾 رسید جدید\nسفارش: <b>${orderNo}</b>\nمشتری: <code>${input.chatId}</code>`,{inline_keyboard:[[ {text:'✅ تایید پرداخت',callback_data:`ap:${orderNo}:${input.chatId}`},{text:'❌ رد رسید',callback_data:`rj:${orderNo}:${input.chatId}`} ]]}); }
else if (txt==='/start'||txt==='start'||cb==='home') { stateSql('main'); send(input.chatId, `سلام 👋\nبه ${safeText(storeName)} خوش آمدید.\nیکی از گزینه‌ها را انتخاب کنید:`, mainMenu()); }
else if (cb==='buy') { stateSql('buying'); send(input.chatId, 'دسته محصول را انتخاب کنید:', categoryMenu()); }
else if (cb==='all') { stateSql('all_products'); listProducts('📋 همه محصولات', catalog); }
else if (cb==='best') { stateSql('best'); listProducts('🔥 محصولات پرفروش', catalog.filter(p=>p.is_bestseller)); }
else if (cb==='new') { stateSql('new'); listProducts('🆕 جدیدترین محصولات', catalog.filter(p=>p.is_new)); }
else if (cb==='fav') { const favKeys=favorites.map(f=>f.product_key); const favProducts=favKeys.map(k=>findProductByKey(k)).filter(Boolean); listProducts('❤️ علاقه‌مندی‌های شما', favProducts); }
else if (cb.startsWith('favadd:')) { const key=cb.split(':')[1]; const p=findProductByKey(key); if(p){ queries.push(`INSERT INTO favorites(chat_id,product_key,product_name,category,subcategory,image,unit_price) VALUES ('${sql(input.chatId)}','${sql(p.product_key)}','${sql(p.name)}','${sql(p.category)}','${sql(p.subcategory)}','${sql(p.image)}',${p.price||0}) ON CONFLICT(chat_id,product_key) DO NOTHING;`); send(input.chatId, `❤️ ${safeText(p.name)} به علاقه‌مندی‌ها اضافه شد.`, {inline_keyboard:[[ {text:'❤️ مشاهده علاقه‌مندی‌ها',callback_data:'fav'}, {text:'🛍 ادامه خرید',callback_data:'buy'} ]]}); } }
else if (cb==='track') { stateSql('tracking'); send(input.chatId, orders.length ? 'آخرین سفارش‌های شما:\n\n'+orders.map(o=>`• ${o.order_no} — ${o.status} — ${money(o.total_amount)} ${currency}`).join('\n') : 'هنوز سفارشی برای شما ثبت نشده است.', mainMenu()); }
else if (cb.startsWith('cat:')) { const ci=Number(cb.split(':')[1]); const cat=categories[ci]; const m=subMenu(ci); stateSql('category'); send(input.chatId, `زیرشاخه‌های «${safeText(cat)}» را انتخاب کنید:`, m.keyboard); }
else if (cb.startsWith('allcat:')) { const ci=Number(cb.split(':')[1]); const cat=categories[ci]; listProducts(`📋 همه محصولات ${cat}`, catalog.filter(p=>p.category===cat)); }
else if (cb.startsWith('sub:')) { const [,ciS,siS]=cb.split(':'); const ci=Number(ciS), si=Number(siS); const cat=categories[ci]; const sub=subMenu(ci).subs[si]; const m=productMenu(ci,si); stateSql('subcategory'); send(input.chatId, `محصولات «${safeText(sub)}» در ${safeText(cat)}:`, m.keyboard); }
else if (cb.startsWith('allsub:')) { const [,ciS,siS]=cb.split(':'); const ci=Number(ciS), si=Number(siS); const cat=categories[ci]; const sub=subMenu(ci).subs[si]; listProducts(`📋 همه محصولات ${sub}`, catalog.filter(p=>p.category===cat && p.subcategory===sub)); }
else if (cb.startsWith('prd:')) { const [,ciS,siS,piS]=cb.split(':'); const ci=Number(ciS), si=Number(siS), pi=Number(piS); const p=productMenu(ci,si).products[pi]; sendProduct(p, productSelectionKeyboard(p,ci,si,pi)); }
else if (cb.startsWith('sz:')) { const [,ciS,siS,piS,sziS]=cb.split(':'); const ci=Number(ciS), si=Number(siS), pi=Number(piS); const p=productMenu(ci,si).products[pi]; const size = sziS==='x' ? '' : (p.sizes[Number(sziS)]||''); if(p.colors.length) send(input.chatId, `${size ? 'سایز '+safeText(size) : 'همه سایزها'} انتخاب شد. حالا رنگ را انتخاب کنید:`, {inline_keyboard:[[ {text:'🎨 همه رنگ‌ها / فرقی ندارد', callback_data:`ad:${ci}:${si}:${pi}:${sziS}:x`} ],...rowsOf(p.colors.map((c,i)=>({text:c,callback_data:`ad:${ci}:${si}:${pi}:${sziS}:${i}`})),2),[{text:'⬅️ محصول',callback_data:`prd:${ci}:${si}:${pi}`}]]}); else addItem(p,size,''); }
else if (cb.startsWith('ad:')) { const [,ciS,siS,piS,sziS,coliS]=cb.split(':'); const ci=Number(ciS), si=Number(siS), pi=Number(piS); const p=productMenu(ci,si).products[pi]; addItem(p, sziS==='x'?'':(p.sizes[Number(sziS)]||''), coliS==='x'?'':(p.colors[Number(coliS)]||'')); }
else if (cb==='cart') { send(input.chatId, cartText(), cartKeyboard()); }
else if (cb==='clearcart') { queries.push(`DELETE FROM carts WHERE chat_id='${sql(input.chatId)}' AND status='open';`); send(input.chatId,'سبد خرید خالی شد.',mainMenu()); }
else if (cb==='checkout') { if(!cartItems.length) send(input.chatId,'سبد خرید خالی است.',categoryMenu()); else send(input.chatId,'روش پرداخت را انتخاب کنید:',{inline_keyboard:[[ {text:'💳 کارت به کارت',callback_data:'pay_card'}, websiteUrl ? {text:'🌐 پرداخت/ثبت در سایت',callback_data:'pay_site'} : {text:'🌐 سایت فعال نیست',callback_data:'cart'} ],[{text:'⬅️ سبد خرید',callback_data:'cart'}]]}); }
else if (cb==='pay_card') { const total=cartItems.reduce((s,it)=>s+Number(it.unit_price||0)*Number(it.qty||1),0); const orderNo='T'+Date.now().toString().slice(-9); queries.push(`INSERT INTO orders(order_no,chat_id,cart_id,status,payment_method,total_amount,reserved_until) SELECT '${orderNo}','${sql(input.chatId)}',id,'pending_payment','card',${total},NOW()+INTERVAL '${reservationMinutes} minutes' FROM carts WHERE chat_id='${sql(input.chatId)}' AND status='open' ORDER BY created_at DESC LIMIT 1;`); for(const it of cartItems) queries.push(`INSERT INTO order_items(order_no,product_key,product_name,category,subcategory,size,color,qty,unit_price) VALUES ('${orderNo}','${sql(it.product_key)}','${sql(it.product_name)}','${sql(it.category)}','${sql(it.subcategory)}','${sql(it.size)}','${sql(it.color)}',${Number(it.qty||1)},${Number(it.unit_price||0)});`); queries.push(`UPDATE carts SET status='pending_payment', reserved_until=NOW()+INTERVAL '${reservationMinutes} minutes', updated_at=NOW() WHERE chat_id='${sql(input.chatId)}' AND status='open';`); stateSql('waiting_receipt',orderNo); send(input.chatId, `شماره سفارش: <b>${orderNo}</b>\nمبلغ: <b>${money(total)}</b> ${currency}\n\nتا ${reservationMinutes} دقیقه مبلغ را کارت‌به‌کارت کنید و عکس رسید را همین‌جا بفرستید.\n\nشماره کارت:\n<code>${safeText(cardNumber)}</code>\nبه نام: ${safeText(cardHolder)}`); }
else if (cb==='pay_site') { send(input.chatId, websiteUrl ? `برای ادامه خرید وارد سایت شوید:\n${websiteUrl}` : 'لینک سایت تنظیم نشده است.', websiteUrl?{inline_keyboard:[[ {text:'🌐 رفتن به سایت', url:websiteUrl} ],[{text:'🏠 منوی اصلی',callback_data:'home'}]]}:cartKeyboard()); }
else { send(input.chatId, 'از منوی زیر ادامه دهید:', mainMenu()); }
return [{ json: { sql: queries.join('\n'), messages } }];
