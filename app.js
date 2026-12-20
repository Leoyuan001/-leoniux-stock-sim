(function () {
  'use strict';

  const STORAGE_KEY = 'shiguang-paper-trading-v1';
  const INITIAL_CASH = 1000000;
  const SCHEMA_VERSION = 2;
  const BADGES = [{id:'first_buy',name:'初次下单',test:s=>s.records.some(r=>r.side==='buy')},{id:'first_sell',name:'完成一笔卖出',test:s=>s.records.some(r=>r.side==='sell')},{id:'market_day',name:'走过一个交易日',test:s=>s.day>=2},{id:'three_days',name:'持续观察',test:s=>s.day>=5},{id:'diverse',name:'分散体验',test:s=>Object.keys(s.positions).length>=3},{id:'trade_five',name:'五笔记录',test:s=>s.records.length>=5},{id:'all_cash',name:'留有余地',test:s=>s.records.some(r=>r.side==='buy')&&s.cash>=INITIAL_CASH*0.5}];
  const COMMISSION_RATE = 0.00025;
  const MIN_COMMISSION = 5;
  const STAMP_RATE = 0.0005;
  const stockSeeds = [
    { code: 'FX-A01', name: '星河智造', industry: '智能制造', price: 48.36, base: 0.014 },
    { code: 'FX-A02', name: '青禾生物', industry: '生物科技', price: 32.18, base: 0.011 },
    { code: 'FX-A03', name: '云岚科技', industry: '云计算', price: 76.52, base: 0.018 },
    { code: 'FX-A04', name: '远山能源', industry: '新能源', price: 26.84, base: 0.013 },
    { code: 'FX-A05', name: '灵犀芯片', industry: '半导体', price: 112.60, base: 0.021 },
    { code: 'FX-A06', name: '暖阳食品', industry: '消费食品', price: 19.73, base: 0.009 },
    { code: 'FX-A07', name: '澄海医疗', industry: '医疗器械', price: 54.27, base: 0.015 },
    { code: 'FX-A08', name: '栖木文创', industry: '文化传媒', price: 38.91, base: 0.017 }
  ];
  const colors = ['#659d7d', '#728eb2', '#bd8875', '#8879aa', '#718c99', '#b18f5a', '#b16e68', '#5d958a'];
  const byId = (id) => document.getElementById(id);
  let state;
  let chartType = 'line';
  let selectedCode = stockSeeds[0].code;
  let tradeSide = 'buy';
  let toastTimer;
  const realUniverse = [
    ['600519','贵州茅台'],['600036','招商银行'],['601318','中国平安'],['600030','中信证券'],['601166','兴业银行'],['600900','长江电力'],
    ['601888','中国中免'],['600276','恒瑞医药'],['600887','伊利股份'],['601398','工商银行'],['601288','农业银行'],['601988','中国银行'],
    ['600000','浦发银行'],['601857','中国石油'],['600028','中国石化'],['601012','隆基绿能'],['688981','中芯国际'],['688256','寒武纪'],
    ['688008','澜起科技'],['688012','中微公司'],['688111','金山办公'],['688036','传音控股'],['000001','平安银行'],['000002','万科Ａ'],
    ['000333','美的集团'],['000651','格力电器'],['000858','五粮液'],['002594','比亚迪'],['000063','中兴通讯'],['002415','海康威视'],
    ['300750','宁德时代'],['300059','东方财富'],['300308','中际旭创'],['300124','汇川技术'],['300015','爱尔眼科'],['301269','华大九天'],
    ['301308','江波龙'],['301236','软通动力'],['301358','湖南裕能'],['300502','新易盛'],['300033','同花顺'],['300760','迈瑞医疗'],
    ['300782','卓胜微'],['300999','金龙鱼'],['300274','阳光电源'],['601077','渝农商行'],['002028','思源电气'],['002241','歌尔股份'],
    ['300903','科翔股份'],['300570','太辰光'],['601939','建设银行'],['600941','中国移动'],['600938','中国海油'],['601088','中国神华'],
    ['601628','中国人寿'],['601138','工业富联'],['601328','交通银行'],['601658','邮储银行'],['601899','紫金矿业'],['601728','中国电信'],
    ['601998','中信银行'],['603259','药明康德'],['002371','北方华创'],['002475','立讯精密'],['601319','中国人保'],['601601','中国太保'],
    ['601225','陕西煤业'],['600150','中国船舶'],['601919','中远海控'],['603993','洛阳钼业'],['601211','国泰海通'],['601816','京沪高铁'],
    ['600919','江苏银行'],['002714','牧原股份'],['003816','中国广核'],['002142','宁波银行'],['600690','海尔智家'],['600309','万华化学'],
    ['600025','华能水电'],['603288','海天味业'],['601869','长飞光纤'],['601995','中金公司'],['600406','国电南瑞'],['601985','中国核电'],
    ['601668','中国建筑'],['601766','中国中车'],['601818','光大银行'],['603268','恒力重工'],['601898','中煤能源'],['600809','山西汾酒'],
    ['600188','兖矿能源'],['600115','中国东航'],['002352','顺丰控股'],['000338','潍柴动力'],['601066','中信建投'],['002379','宏桥控股'],
    ['601336','新华保险'],['600031','三一重工'],['601009','南京银行'],['600183','生益科技'],['000725','京东方Ａ'],['603986','兆易创新'],
    ['002463','沪电股份'],['600989','宝丰能源'],['002384','东山精密'],['601688','华泰证券'],['600016','民生银行'],['601100','恒立液压'],
    ['000776','广发证券'],['600660','福耀玻璃'],['002916','深南电路'],['002050','三花智控'],['600018','上港集团'],['002001','新和成'],
    ['601600','中国铝业'],['600999','招商证券'],['600019','宝钢股份'],['600050','中国联通'],['601169','北京银行'],['601111','中国国航'],
    ['600926','杭州银行'],['000568','泸州老窖'],['000792','盐湖股份'],['600886','国投电力'],['601229','上海银行'],['601872','招商轮船'],
    ['601881','中国银河'],['600760','中航沈飞'],['600111','北方稀土'],['600011','华能国际'],['603019','中科曙光'],['001289','龙源电力'],
    ['600547','山东黄金'],['600176','中国巨石'],['601669','中国电建'],['600346','恒力石化'],['600600','青岛啤酒'],['002493','荣盛石化'],
    ['600015','华夏银行'],['601390','中国中铁'],['000166','申万宏源'],['002938','鹏鼎控股'],['600104','上汽集团'],['603296','华勤技术'],
    ['000617','中油资本'],['000100','TCL科技'],['000538','云南白药'],['601800','中国交建'],['600362','江西铜业'],['601868','中国能建'],
    ['601633','长城汽车'],['603501','豪威集团'],['603893','瑞芯微'],['600584','长电科技'],['000408','藏格矿业'],['601727','上海电气'],
    ['601825','沪农商行'],['600795','国电电力'],['600487','亨通光电'],['600585','海螺水泥'],['600489','中金黄金'],['601006','大秦铁路'],
    ['600029','南方航空'],['000895','双汇发展'],['002736','国信证券'],['600089','特变电工'],['600674','川投能源'],['002600','领益智造'],
    ['600026','中远海能'],['600905','三峡能源'],['601838','成都银行'],['002648','卫星化学'],['600988','赤峰黄金'],['601689','拓普集团'],
    ['605499','东鹏饮料'],['600893','航发动力'],['002281','光迅科技'],['601698','中国卫通'],['000958','电投产融'],['600010','包钢股份'],
    ['002230','科大讯飞'],['600958','东方证券'],['000657','中钨高新'],['002128','电投能源'],['601186','中国铁建'],['600436','片仔癀'],
    ['601991','大唐发电'],['601916','浙商银行'],['002027','分众传媒'],['605117','德业股份'],['002311','海大集团'],['300394','天孚通信'],
    ['300604','长川科技'],['302132','中航成飞'],['300408','三环集团'],['300476','胜宏科技'],['300207','欣旺达'],['300433','蓝思科技'],
    ['300498','温氏股份'],['300014','亿纬锂能'],['300759','康龙化成'],['300390','天华新能'],['301165','锐捷网络'],['300442','润泽科技'],
    ['301377','鼎泰高科'],['300866','安克创新'],['301526','国际复材'],['301200','大族数控'],['300857','协创数据'],['300454','深信服'],
    ['300666','江丰电子'],['300339','润和软件'],['300054','鼎龙股份'],['300628','亿联网络'],['300620','光库科技'],['300765','石药创新'],
    ['301217','铜冠铜箔'],['300661','圣邦股份'],['300450','先导智能'],['300832','新产业'],['300979','华利集团'],['300223','君正股份'],
    ['300475','香农芯创'],['300012','华测检测'],['300017','网宿科技'],['300757','罗博特科'],['300413','芒果超媒'],['300418','昆仑万维'],
    ['300058','蓝色光标'],['300316','晶盛机电'],['301550','斯菱智驱'],['300803','指南针'],['300136','信维通信'],['300037','新宙邦'],
    ['300458','全志科技'],['300285','国瓷材料'],['300548','长芯博创'],['300567','精测电子'],['300115','长盈精密'],['300347','泰格医药'],
    ['300373','扬杰科技'],['301511','德福科技'],['300395','菲利华'],['300672','国科微'],['300751','迈为股份'],['300896','爱美客'],
    ['300748','金力永磁'],['300972','万辰集团'],['300122','智飞生物'],['300487','蓝晓科技'],['300251','光线传媒'],['300919','中伟新材'],
    ['301018','申菱环境'],['300001','特锐德'],['300346','南大光电'],['300677','英科医疗'],['300953','震裕科技'],['688041','海光信息'],
    ['688235','百济神州'],['688347','华虹宏力'],['688169','石头科技'],['688777','中控技术'],['688519','南亚新材'],['688072','拓荆科技'],
    ['688617','惠泰医疗'],['688322','奥比中光'],['688082','盛美上海'],['688120','华海清科'],['688313','仕佳光子'],['688361','中科飞测'],
    ['688506','百利天恒'],['688498','源杰科技'],['688271','联影医疗'],['688126','沪硅产业'],['688428','诺诚健华'],['688702','盛科通信'],
    ['688172','燕东微'],['688146','中船特气'],['688585','上纬新材'],['688525','佰维存储'],['688187','时代电气'],['688630','芯碁微装'],
    ['688183','生益电子'],['688396','华润微'],['688037','芯源微'],['688249','晶合集成'],['688188','柏楚电子'],['688629','华丰科技'],
    ['688002','睿创微纳'],['688385','复旦微电'],['688469','芯联集成'],['688009','中国通号'],['688019','安集科技'],['688331','荣昌生物'],
    ['688017','绿的谐波'],['688200','华峰测控'],['688521','芯原股份'],['688234','天岳先进'],['688018','乐鑫科技'],['688432','有研硅']
  ].map(([code,name])=>({code,name,industry:'A股'}));
  let mode = 'history', realDates = [], replayIndex = -1, selectedReal = [], liveTimer = null, fallbackNotice = '', liveStocks = [];
  function marketPrefix(code) { return code.startsWith('6') ? 'sh' : (code.startsWith('4')||code.startsWith('8')||code.startsWith('9') ? 'bj' : 'sz'); }
  function apiCode(code) { return marketPrefix(code)+code; }
  function realLimit(stock, date) { const c=stock.code, d=Number(date.replaceAll('-','')); if ((c.startsWith('300')||c.startsWith('301')) && d>=20200824) return .2; if(c.startsWith('688')||c.startsWith('689'))return .2; if(marketPrefix(c)==='bj')return .3; return /ST/i.test(stock.name)? .05:.1; }
  function formatQuoteTime(t) { t = String(t || ''); return /^\d{14}$/.test(t) ? `${t.slice(0,4)}-${t.slice(4,6)}-${t.slice(6,8)} ${t.slice(8,10)}:${t.slice(10,12)}:${t.slice(12,14)}` : (t || '—'); }
  function renderLiveQuotes() { const box=byId('live-quotes'); if(!box)return; box.innerHTML=liveStocks.map(s=>{const diff=round(s.price-s.previousClose);const c=cls(diff);return `<article class="live-card"><div class="live-card-head"><strong>${s.name}</strong><span>${s.code}</span></div><div class="live-card-price ${c}">${money(s.price)} <small>${diff>0?'+':'−'}${Math.abs(diff).toFixed(2)}　${s.changePct>0?'+':s.changePct<0?'−':''}${Math.abs(s.changePct).toFixed(2)}%</small></div><dl><div><dt>今开</dt><dd>${money(s.open)}</dd></div><div><dt>最高</dt><dd>${money(s.high)}</dd></div><div><dt>最低</dt><dd>${money(s.low)}</dd></div><div><dt>昨收</dt><dd>${money(s.previousClose)}</dd></div></dl><div class="live-card-time">更新时间 ${formatQuoteTime(s.time)}</div></article>`;}).join(''); }
  function refreshModeUI() {
    byId('history-controls').classList.toggle('hidden',mode!=='history'); byId('live-controls').classList.toggle('hidden',mode!=='live'); byId('live-quotes').classList.toggle('hidden',mode!=='live');
    byId('mode-history').classList.toggle('active',mode==='history'); byId('mode-live').classList.toggle('active',mode==='live'); byId('mode-fiction').classList.toggle('active',mode==='fiction');
    byId('trade-form').classList.toggle('hidden',mode==='live'); byId('market-source').textContent=mode==='fiction'?'虚构行情 · ':mode==='live'?'实时行情 · ':'真实历史行情 · ';
    byId('mode-message').textContent=fallbackNotice || (mode==='fiction'?'虚构数据，仅供模拟练习':mode==='live'?'数据来源：腾讯行情 · 行情可能有延迟或误差':'真实历史行情回放 · 数据来源：腾讯行情 · 不复权');
    byId('top-notice').innerHTML=`<span class="notice-dot"></span>${mode==='fiction'?'虚构数据，仅供模拟练习':mode==='live'?'数据来源：腾讯行情':'真实历史行情回放 · 腾讯行情'}`;
    byId('advance-day').textContent=mode==='history'?'推进交易日':'推进模拟日'; byId('market-hint').textContent=mode==='fiction'?'行情按随机游走规则每日更新，涨跌幅限制 ±10%':mode==='live'?'实时行情来自腾讯行情，仅供查看，可能有延迟或误差':'按真实交易日回放，非交易日自动跳过；涨跌停按板块：主板 ±10%，创业板（2020-08-24 起）和科创板 ±20%，北交所 ±30%'; document.querySelector('.seed-tools').classList.toggle('hidden',mode!=='fiction');document.querySelector('.flash-news').classList.toggle('hidden',mode!=='fiction');
  }
  function fetchTimeout(url) { return Promise.race([fetch(url).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()}),new Promise((_,reject)=>setTimeout(()=>reject(Error('请求超时（8 秒）')),8000))]); }
  async function loadHistory() {
    const picks=[...byId('history-stocks').selectedOptions].map(o=>o.value), custom=byId('custom-code').value.trim();if(/^\d{6}$/.test(custom)&&!picks.includes(custom))picks.push(custom); const start=byId('history-start').value,end=byId('history-end').value;
    if(!picks.length||picks.length>8)return notify('请选择 1 到 8 只股票。','error'); if(!start||!end||start>end)return notify('请检查历史日期范围。','error');
    if((realDates.length||state.records.length||Object.keys(state.positions).length)&&!window.confirm('重新选择股票或区间会重置账户、持仓和交易记录。确认继续？'))return;
    selectedReal=picks; mode='history'; fallbackNotice=''; byId('load-history').disabled=true; byId('load-history').textContent='正在加载…'; refreshModeUI();
    try {
      const loaded=await Promise.all(picks.map(async code=>{const meta=realUniverse.find(x=>x.code===code)||{code,name:code,industry:'A股'};let from=new Date(new Date(start+'T00:00:00').getTime()-20*86400000).toISOString().slice(0,10), rows=[]; for(let part=0;part<5&&from<=end;part++){const url=`https://web.ifzq.gtimg.cn/appstock/app/kline/kline?param=${apiCode(code)},day,${from},${end},640`; const raw=JSON.parse(new TextDecoder().decode(await fetchTimeout(url)));const key=apiCode(code);const batch=raw.data?.[key]?.day||[];rows=rows.concat(batch);if(batch.length<640)break;const last=batch[batch.length-1][0];const dt=new Date(last+'T00:00:00');dt.setDate(dt.getDate()+1);from=dt.toISOString().slice(0,10);} const priorRows=rows.filter(r=>r[0]<start); const priorClose=priorRows.length?+priorRows[priorRows.length-1][2]:null; rows=rows.filter(r=>r[0]>=start&&r[0]<=end).map(r=>({date:r[0],open:+r[1],close:+r[2],high:+r[3],low:+r[4],volume:+r[5]}));if(!rows.length)throw Error(meta.name+'没有返回历史数据');return {...meta,history:rows,priorClose,price:rows[0].close,previousClose:priorClose??rows[0].open};}));
      const dates=[...new Set(loaded.flatMap(s=>s.history.map(x=>x.date)))].sort(); if(!dates.length)throw Error('接口返回空数据');
      const old=state; state={...old,stocks:loaded,positions:{},records:[],cash:INITIAL_CASH,previousAsset:INITIAL_CASH,day:1,seed:old.seed,achievements:[]}; selectedCode=picks[0]; realDates=dates;replayIndex=0; applyRealDate(); persist();
      renderAll();notify(`已加载 ${dates.length} 个交易日。`,'success');
    } catch(e){ state=makeInitialState();mode='fiction';selectedCode=stockSeeds[0].code;fallbackNotice=`真实行情加载失败，已退回虚构行情：${e.message}`;persist();renderAll();notify(fallbackNotice,'error'); }
    finally {byId('load-history').disabled=false;byId('load-history').textContent='加载并开始回放';refreshModeUI();}
  }
  function applyRealDate(){const date=realDates[replayIndex];state.day=replayIndex+1;state.stocks.forEach(s=>{const idx=s.history.findIndex(p=>p.date===date);s.visibleIndex=idx;if(idx<0){const prior=s.history.filter(p=>p.date<date).pop();if(prior){s.previousClose=prior.close;s.price=prior.close;}return;}s.previousClose=idx?s.history[idx-1].close:(s.priorClose??s.history[idx].open);s.price=s.history[idx].close;});byId('market-date').textContent=date;byId('header-date').textContent=date;}
  async function refreshLive(){try{const codes=[...byId('live-stock').selectedOptions].map(o=>o.value);if(!codes.length)return;const buf=await fetchTimeout('https://qt.gtimg.cn/q='+codes.map(apiCode).join(','));const lines=new TextDecoder('gbk').decode(buf).trim().split(';');const live=lines.map(line=>{const m=line.match(/v_(\w+)="([^"]*)"/);if(!m)return null;const a=m[2].split('~');return {code:a[2],name:a[1],price:+a[3],previousClose:+a[4],open:+a[5],time:a[30],change:+a[31],changePct:+a[32],high:+a[33],low:+a[34],industry:'A股',history:[{open:+a[5],close:+a[3],high:+a[33],low:+a[34]}]};}).filter(s=>s&&s.price>0);if(!live.length)throw Error('接口返回空数据');liveStocks=live;selectedCode=live[0].code;renderLiveQuotes();byId('live-updated').textContent='更新时间 '+formatQuoteTime(live[0].time)+' · 行情可能有延迟或误差';renderAll();}catch(e){fallbackNotice=`实时行情获取失败，已退回虚构行情：${e.message}`;const backup=safeGet(REPLAY_BACKUP_KEY); let restored=null; try{restored=backup?JSON.parse(backup):null;}catch(_){restored=null;} if(restored&&Array.isArray(restored.realDates)&&restored.realDates.length){state=restored;realDates=restored.realDates;replayIndex=restored.replayIndex;selectedReal=restored.selectedReal||[];mode='history';selectedCode=restored.selectedCode||state.stocks[0].code;fallbackNotice=`实时行情获取失败，已回到真实历史回放：${e.message}`;applyRealDate();} else {if(!state.stocks.some(s=>stockSeeds.some(f=>f.code===s.code)))state=makeInitialState();mode='fiction';}if(liveTimer){clearInterval(liveTimer);liveTimer=null;}persist();renderAll();refreshModeUI();notify(fallbackNotice,'error');}}
  function setMode(next){mode=next;fallbackNotice='';if(liveTimer){clearInterval(liveTimer);liveTimer=null;}if(next==='fiction'&&state.stocks.some(s=>!stockSeeds.some(f=>f.code===s.code))){state=makeInitialState();selectedCode=stockSeeds[0].code;notify('已切换到虚构行情，账户已重置。','error');}refreshModeUI();if(next==='live'){const sel=byId('live-stock');const want=(selectedReal.length?selectedReal:[...byId('history-stocks').selectedOptions].map(o=>o.value));if(want.length)[...sel.options].forEach(o=>{o.selected=want.includes(o.value);});if(![...sel.selectedOptions].length&&sel.options.length)sel.options[0].selected=true;refreshLive();}persist();}

  function hashSeed(seed) { let h = 2166136261; for (const c of seed) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
  function seeded(seed, salt) { let t = (hashSeed(seed) + Math.imul(salt + 1, 0x6D2B79F5)) >>> 0; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }
  function newSeed() { return Math.random().toString(36).slice(2, 8).toUpperCase(); }
  function makeInitialState(seed = newSeed()) {
    const stocks = stockSeeds.map((stockSeed, stockIndex) => {
      let price = stockSeed.price;
      const history = [];
      for (let i = 0; i < 30; i += 1) {
        const change = (seeded(seed, i * 24 + stockIndex * 3) - 0.5) * stockSeed.base * 2.3;
        const close = round(price * (1 + change));
        const spread = Math.max(0.01, close * stockSeed.base * (0.3 + seeded(seed, i * 24 + stockIndex * 3 + 1) * 0.7));
        const open = round(price);
        history.push({ open, close, high: round(Math.max(open, close) + spread), low: round(Math.max(0.01, Math.min(open, close) - spread)) });
        price = close;
      }
      const current = stockSeed.price;
      const previous = history[history.length - 1].close;
      history.push({ open: previous, close: current, high: round(Math.max(previous, current) * 1.006), low: round(Math.min(previous, current) * 0.994) });
      return { ...stockSeed, price: current, previousClose: previous, history: history.slice(-30) };
    });
    return { schemaVersion: SCHEMA_VERSION, seed, cash: INITIAL_CASH, day: 1, stocks, positions: {}, records: [], previousAsset: INITIAL_CASH, achievements: [], createdAt: Date.now() };
  }

  function round(value) { return Math.round((value + Number.EPSILON) * 100) / 100; }
  function money(value) { return '¥' + Number(value || 0).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function signedMoney(value) { return (value > 0 ? '+' : value < 0 ? '−' : '') + money(Math.abs(value)); }
  function pct(value) { return (value > 0 ? '+' : value < 0 ? '−' : '') + Math.abs(value).toFixed(2) + '%'; }
  function cls(value) { return value > 0 ? 'up' : value < 0 ? 'down' : 'flat'; }
  function todayLabel() {
    const date = new Date(2026, 0, 5);
    date.setDate(date.getDate() + (state.day - 1));
    return date.getFullYear() + '年' + String(date.getMonth() + 1).padStart(2, '0') + '月' + String(date.getDate()).padStart(2, '0') + '日';
  }
  function currentDayTime() { if (mode === 'history' && realDates[replayIndex]) { const [y, m, d] = realDates[replayIndex].split('-'); return `${y}年${m}月${d}日 15:00`; } return todayLabel() + ' 15:00'; }
  function findStock(code) { return (mode==='live'?liveStocks.find(stock=>stock.code===code):null) || state.stocks.find(stock=>stock.code===code); }
  function positionMarketValue() { return Object.keys(state.positions).reduce((sum, code) => sum + state.positions[code].quantity * findStock(code).price, 0); }
  function totalAssets() { return state.cash + positionMarketValue(); }
  function commission(amount) { return Math.max(MIN_COMMISSION, round(amount * COMMISSION_RATE)); }
  function currentLimitRate(stock){return mode==='history'?realLimit(stock,realDates[replayIndex]||'2024-01-02'):.1;}
  function safeGet(key) { try { return localStorage.getItem(key); } catch (_) { return null; } }
  function safeSet(key, value) { try { localStorage.setItem(key, value); } catch (_) { /* Storage may be unavailable. */ } }
  const REPLAY_BACKUP_KEY = 'shiguang-replay-backup';
  function persist() { if (mode === 'live' && realDates.length) { safeSet(REPLAY_BACKUP_KEY, JSON.stringify({...state, mode:'history'})); return; } state.mode=mode;state.selectedCode=selectedCode;state.realDates=realDates;state.replayIndex=replayIndex;state.selectedReal=selectedReal;state.historyStart=byId('history-start')?.value;state.historyEnd=byId('history-end')?.value;safeSet(STORAGE_KEY, JSON.stringify(state)); }
  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.schemaVersion === SCHEMA_VERSION && typeof parsed.seed === 'string' && Array.isArray(parsed.stocks) && parsed.stocks.length >= 1 && parsed.positions && Array.isArray(parsed.records) && Number.isFinite(parsed.cash)) {
          if (parsed.mode && parsed.mode !== 'fiction' && Number.isFinite(parsed.day) && Number.isFinite(parsed.previousAsset)) return parsed;
          const seedMap = new Map(stockSeeds.map((s) => [s.code, s]));
          parsed.stocks = parsed.stocks.map((stock) => ({ ...seedMap.get(stock.code), ...stock })).filter((stock) => seedMap.has(stock.code));
          if (parsed.stocks.length >= 1 && Number.isFinite(parsed.day) && Number.isFinite(parsed.previousAsset)) return parsed;
        }
      }
    } catch (_) { /* Corrupt or blocked storage starts a fresh in-memory account. */ }
    const fresh = makeInitialState();
    let hadSave = false; try { hadSave = !!localStorage.getItem(STORAGE_KEY); } catch (_) {}
    if (hadSave) setTimeout(() => notify('存档损坏或版本不符，已为你重新开始。', 'error'), 0);
    return fresh;
  }

  function sparkline(stock) {
    const values = stock.history.map((p) => p.close);
    const min = Math.min(...values); const max = Math.max(...values); const span = max - min || 1;
    const points = values.map((v, i) => `${(i / (values.length - 1) * 66).toFixed(1)},${(21 - ((v - min) / span) * 17).toFixed(1)}`).join(' ');
    const rising = stock.price >= stock.previousClose;
    const color = rising ? '#e26764' : '#18a876';
    return `<svg class="sparkline" viewBox="0 0 70 24" aria-hidden="true"><polyline points="${points}" fill="none" stroke="${color}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/><circle cx="66" cy="${(21 - ((values[values.length - 1] - min) / span) * 17).toFixed(1)}" r="2" fill="${color}"/></svg>`;
  }

  function renderMarket() {
    const query = byId('stock-search').value.trim().toLowerCase();
    const marketStocks=mode==='live'?liveStocks:state.stocks; const list = marketStocks.filter((s) => `${s.name} ${s.code} ${s.industry}`.toLowerCase().includes(query));
    byId('market-empty').classList.toggle('hidden', list.length > 0);
    byId('market-body').innerHTML = list.map((s, i) => {
      const diff = round(s.price - s.previousClose); const change = diff / s.previousClose * 100;
      const colorClass = cls(diff);
      return `<tr data-code="${s.code}" class="${selectedCode === s.code ? 'selected' : ''}"><td class="stock-cell"><div class="stock-name-line"><span class="stock-emblem c${stockSeeds.findIndex(x => x.code === s.code) + 1}">${s.name.slice(0, 1)}</span>${s.name}<span class="stock-industry">${s.industry}</span></div><div class="stock-symbol">${s.code}</div></td><td class="number ${colorClass}">${money(s.price)}</td><td class="number ${colorClass}">${diff > 0 ? '+' : diff < 0 ? '−' : ''}${Math.abs(diff).toFixed(2)}</td><td class="number ${colorClass}">${pct(change)}</td><td>${sparkline(s)}</td><td><button class="row-select" data-select="${s.code}">查看</button></td></tr>`;
    }).join('');
    byId('market-body').querySelectorAll('tr').forEach((row) => row.addEventListener('click', () => selectStock(row.dataset.code)));
    const up = state.stocks.filter((s) => s.price > s.previousClose).length;
    byId('up-count').textContent = up; byId('down-count').textContent = state.stocks.length - up;
    const index = state.stocks.reduce((sum, s) => sum + s.price / s.previousClose, 0) / state.stocks.length;
    byId('index-value').textContent = (3128.42 * index).toFixed(2);
    byId('index-change').textContent = (index >= 1 ? '▲ ' : '▼ ') + pct((index - 1) * 100);
    byId('index-change').className = 'index-change ' + cls(index - 1);
  }

  function selectStock(code) {
    selectedCode = code;
    renderMarket(); renderTrade(); drawChart();
  }

  function renderTrade() {
    const stock = findStock(selectedCode);
    if (!stock) return;
    const diff = round(stock.price - stock.previousClose); const change = diff / stock.previousClose * 100;
    byId('selected-stock').innerHTML = `<div class="selected-stock-card"><div class="selected-top"><div><span class="selected-name">${stock.name}</span><span class="selected-code">${stock.code}</span></div><span class="selected-price ${cls(diff)}">${money(stock.price)}</span></div><div class="selected-bottom"><span>${stock.industry}</span><span class="${cls(diff)}">${diff > 0 ? '+' : diff < 0 ? '−' : ''}${Math.abs(diff).toFixed(2)}　${pct(change)}</span></div><div class="selected-limit">涨停 ${money(round(stock.previousClose * (1 + currentLimitRate(stock))))}　·　跌停 ${money(round(stock.previousClose * (1 - currentLimitRate(stock))))}</div></div>`;
    byId('submit-trade').disabled = false;
    updateTradeEstimate();
  }

  function setTradeSide(side) {
    tradeSide = side;
    document.querySelectorAll('.trade-side').forEach((button) => { button.classList.toggle('active', button.dataset.side === side); });
    byId('submit-trade').className = 'button ' + (side === 'buy' ? 'button-buy' : 'button-sell') + ' trade-submit';
    byId('submit-trade').textContent = side === 'buy' ? '买入' : '卖出';
    updateTradeEstimate();
  }

  function canSell(position) { return position ? Math.max(0, position.quantity - position.locked) : 0; }
  function updateTradeEstimate() {
    const stock = findStock(selectedCode); const quantity = Number(byId('trade-quantity').value);
    if (!stock || !Number.isFinite(quantity) || quantity <= 0) { ['estimate-amount','estimate-fee','estimate-stamp','estimate-net'].forEach(id => byId(id).textContent = '—'); return; }
    const amount = round(stock.price * quantity); const fee = commission(amount); const stamp = tradeSide === 'sell' ? round(amount * STAMP_RATE) : 0;
    byId('estimate-amount').textContent = money(amount); byId('estimate-fee').textContent = money(fee); byId('estimate-stamp').textContent = money(stamp); byId('estimate-stamp-row').classList.toggle('hidden', tradeSide !== 'sell');
    byId('estimate-net').textContent = money(tradeSide === 'buy' ? amount + fee : amount - fee - stamp);
    const position = state.positions[selectedCode];
    document.querySelector('.field-label').textContent = tradeSide === 'sell' && position ? `交易数量 · 可卖 ${canSell(position).toLocaleString()} 股` : '交易数量';
  }

  function notify(message, type) {
    const region = byId('toast-region'); const toast = document.createElement('div');
    toast.className = 'toast ' + (type || ''); toast.textContent = message; region.appendChild(toast);
    window.clearTimeout(toastTimer); toastTimer = window.setTimeout(() => toast.remove(), 3300);
  }

  function executeTrade(event) {
    event.preventDefault();
    if(mode==='live')return notify('实时查看仅展示行情，请在历史回放中模拟交易。','error');
    const stock = findStock(selectedCode); const quantity = Number(byId('trade-quantity').value);
    if (!stock) return notify('请先选择一只股票。', 'error');
    if (!Number.isInteger(quantity) || quantity <= 0 || quantity % 100 !== 0) return notify('交易数量必须是 100 股的正整数倍。', 'error');
    const amount = round(stock.price * quantity); const fee = commission(amount); const pos = state.positions[selectedCode];
    if (tradeSide === 'buy') {
      if (stock.price >= round(stock.previousClose * (1+currentLimitRate(stock)))) return notify('该股票已涨停，当前不能买入。', 'error');
      if (state.cash + 0.0001 < amount + fee) return notify('可用资金不足，无法完成本次买入。', 'error');
      state.cash = round(state.cash - amount - fee);
      if (pos) {
        const totalCost = pos.cost * pos.quantity + amount + fee;
        pos.quantity += quantity; pos.cost = totalCost / pos.quantity; pos.locked += quantity;
      } else state.positions[selectedCode] = { quantity, locked: quantity, cost: (amount + fee) / quantity };
      state.records.unshift({ day: state.day, time: currentDayTime(), code: selectedCode, side: 'buy', price: stock.price, quantity, fee, amount });
      notify(`买入 ${stock.name} ${quantity.toLocaleString()} 股，成交成功。`, 'success');
    } else {
      if (!pos || canSell(pos) < quantity) return notify('可卖数量不足；当天买入的股票需等下个交易日解锁。', 'error');
      if (stock.price <= round(stock.previousClose * (1-currentLimitRate(stock)))) return notify('该股票已跌停，当前不能卖出。', 'error');
      const stamp = round(amount * STAMP_RATE); const totalFee = fee + stamp;
      state.cash = round(state.cash + amount - totalFee);
      const remain = pos.quantity - quantity;
      if (remain <= 0) delete state.positions[selectedCode];
      else { pos.quantity = remain; /* A sale can only use unlocked shares, so today's locked lots remain locked. */ }
      state.records.unshift({ day: state.day, time: currentDayTime(), code: selectedCode, side: 'sell', price: stock.price, quantity, fee: totalFee, amount });
      notify(`卖出 ${stock.name} ${quantity.toLocaleString()} 股，成交成功。`, 'success');
    }
    byId('trade-quantity').value = '100'; persist(); renderAll();
  }

  function advanceDay() {
    if(mode==='history') { if(replayIndex+1>=realDates.length){notify('已到区间末尾。','error');return;} state.previousAsset=totalAssets();replayIndex++;applyRealDate();Object.values(state.positions).forEach(p=>p.locked=0);persist();renderAll();notify(`已推进至 ${realDates[replayIndex]}，持仓已解锁。`,'success');return; }
    const currentAsset = totalAssets(); state.previousAsset = currentAsset;
    state.stocks.forEach((stock) => {
      stock.previousClose = stock.price;
      const idx = stockSeeds.findIndex(x => x.code === stock.code); const baseSalt = state.day * 100 + idx * 10;
      const shock = (seeded(state.seed, baseSalt) + seeded(state.seed, baseSalt + 1) + seeded(state.seed, baseSalt + 2) - 1.5) * stock.base * 1.35;
      const limitUp = round(stock.previousClose * 1.1); const limitDown = round(stock.previousClose * 0.9);
      const newPrice = Math.min(limitUp, Math.max(limitDown, round(stock.price * (1 + shock))));
      const open = round(stock.price); const spread = Math.max(0.01, newPrice * stock.base * (0.25 + seeded(state.seed, baseSalt + 3) * 0.75));
      stock.price = newPrice;
      stock.history.push({ open, close: newPrice, high: round(Math.min(limitUp, Math.max(open, newPrice) + spread)), low: round(Math.max(limitDown, Math.min(open, newPrice) - spread)) });
      stock.history = stock.history.slice(-30);
    });
    state.day += 1;
    Object.values(state.positions).forEach((position) => { position.locked = 0; });
    persist(); renderAll(); notify(`已推进至模拟第 ${state.day} 个交易日，持仓已解锁。`, 'success');
  }

  function renderSummary() {
    const market = positionMarketValue(); const total = state.cash + market; const totalPnl = total - INITIAL_CASH; const daily = total - state.previousAsset;
    byId('cash').textContent = money(state.cash); byId('market-value').textContent = money(market); byId('total-assets').textContent = money(total);
    byId('daily-pnl').textContent = signedMoney(daily); byId('daily-pnl').className = 'asset-value ' + cls(daily);
    byId('total-pnl').textContent = signedMoney(totalPnl); byId('total-pnl').className = 'asset-value ' + cls(totalPnl);
    byId('total-return').textContent = pct(totalPnl / INITIAL_CASH * 100);
    byId('position-count').textContent = `${Object.keys(state.positions).length} 只股票`;
    byId('seed-code').textContent = state.seed; byId('news-day').textContent = state.day; const news = ['虚构的晨雾板块交投平稳，观察者关注成交节奏。','本地虚构快讯：云层指数温和波动，暂无额外规则事件。','虚构市场简报：多个模拟板块涨跌互现，练习保持耐心。','本地演练提示：今日模拟市场波动略有增加。']; byId('daily-news').textContent = news[seeded(state.seed, state.day * 919) * news.length | 0];
    if(mode==='fiction'){byId('header-date').textContent = `模拟第 ${state.day} 日`; byId('market-date').textContent = todayLabel();}else if(mode==='history'&&realDates[replayIndex]){byId('header-date').textContent=realDates[replayIndex];byId('market-date').textContent=realDates[replayIndex];}
  }

  function renderPositions() {
    const entries = Object.entries(state.positions).filter(([, p]) => p.quantity > 0);
    byId('positions-empty').classList.toggle('hidden', entries.length > 0);
    byId('positions-summary').textContent = entries.length ? `${entries.length} 只股票` : '暂无持仓';
    byId('positions-body').innerHTML = entries.map(([code, p]) => {
      const s = findStock(code); const pnl = (s.price - p.cost) * p.quantity; const rate = (s.price - p.cost) / p.cost * 100;
      return `<tr><td class="position-stock"><strong>${s.name}</strong><span>${s.code} · ${s.industry}</span></td><td>${p.quantity.toLocaleString()} 股</td><td>${canSell(p).toLocaleString()} 股 ${canSell(p) === 0 ? '<span class="lock-label">次日可卖 · T+1 锁定</span>' : p.locked ? '<span class="lock-label">部分 T+1 锁定</span>' : ''}</td><td>${money(p.cost)}</td><td class="${cls(s.price - p.cost)}">${money(s.price)}</td><td class="position-pl ${cls(pnl)}">${signedMoney(pnl)}</td><td class="${cls(rate)}">${pct(rate)}</td><td><button class="tiny-action" data-sell="${code}" ${canSell(p) === 0 ? 'disabled title="次日可卖"' : ''}>${canSell(p) === 0 ? '次日可卖' : '卖出'}</button></td></tr>`;
    }).join('');
    byId('positions-body').querySelectorAll('[data-sell]').forEach((button) => button.addEventListener('click', () => { selectStock(button.dataset.sell); setTradeSide('sell'); document.querySelector('.trade-panel').scrollIntoView({ behavior: 'smooth', block: 'center' }); }));
  }

  function renderRecords() {
    byId('records-empty').classList.toggle('hidden', state.records.length > 0);
    byId('records-count').textContent = `${state.records.length} 笔成交`;
    byId('records-body').innerHTML = state.records.slice(0, 100).map((r) => {
      const s = findStock(r.code); const sell = r.side === 'sell';
      const recTime = (mode==='history' && /^2026年/.test(r.time) && realDates[r.day-1]) ? realDates[r.day-1].replace(/(\d{4})-(\d{2})-(\d{2})/, '$1年$2月$3日') + ' 15:00' : r.time; return `<tr><td>${recTime}<br><span style="color:#a7b0b3">第 ${r.day} 日</span></td><td class="record-stock"><strong>${s ? s.name : r.code}</strong><span>${r.code}</span></td><td><span class="side-chip ${sell ? 'sell' : 'buy'}">${sell ? '卖出' : '买入'}</span></td><td>${money(r.price)}</td><td>${r.quantity.toLocaleString()} 股</td><td>${money(r.fee)}</td><td>${money(r.amount)}</td></tr>`;
    }).join('');
  }

  function drawChart() {
    const canvas = byId('price-chart'); const ctx = canvas.getContext('2d'); const stock = findStock(selectedCode);
    if (!ctx || !stock) return;
    const rect = canvas.getBoundingClientRect(); const dpr = Math.max(1, window.devicePixelRatio || 1);
    canvas.width = Math.round(rect.width * dpr); canvas.height = Math.round(rect.height * dpr); ctx.scale(dpr, dpr);
    const w = rect.width; const h = rect.height; ctx.clearRect(0, 0, w, h);
    const visible=mode==='history'?stock.history.slice(0,(stock.visibleIndex??0)+1):stock.history; const series = visible.slice(-30); const vals = series.flatMap((p) => [p.high, p.low]);
    let min = Math.min(...vals); let max = Math.max(...vals); const pad = (max - min || max * 0.04) * 0.14; min -= pad; max += pad;
    const left = 40; const right = w - 7; const top = 9; const bottom = h - 23; const plotH = bottom - top; const plotW = right - left;
    const yOf = (v) => bottom - (v - min) / (max - min) * plotH;
    ctx.font = '9px sans-serif'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 4; i += 1) {
      const y = top + plotH * i / 3; const value = max - (max - min) * i / 3;
      ctx.strokeStyle = '#edf1f1'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(left, Math.round(y) + .5); ctx.lineTo(right, Math.round(y) + .5); ctx.stroke();
      ctx.fillStyle = '#a2adaf'; ctx.fillText(value.toFixed(2), left - 7, y);
    }
    const step = plotW / series.length;
    if (chartType === 'line') {
      const points = series.map((p, i) => ({ x: left + (i + .5) * step, y: yOf(p.close) }));
      ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y));
      ctx.lineTo(points[points.length - 1].x, bottom); ctx.lineTo(points[0].x, bottom); ctx.closePath();
      const gradient = ctx.createLinearGradient(0, top, 0, bottom); gradient.addColorStop(0, 'rgba(102,158,130,.19)'); gradient.addColorStop(1, 'rgba(102,158,130,0)'); ctx.fillStyle = gradient; ctx.fill();
      ctx.beginPath(); points.forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.strokeStyle = '#6a9f85'; ctx.lineWidth = 1.7; ctx.lineJoin = 'round'; ctx.stroke();
      const last = points[points.length - 1]; ctx.beginPath(); ctx.arc(last.x, last.y, 3, 0, Math.PI * 2); ctx.fillStyle = '#6a9f85'; ctx.fill();
    } else {
      series.forEach((p, i) => {
        const x = left + (i + .5) * step; const rising = p.close >= p.open; const color = rising ? '#e26764' : '#18a876';
        ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x, yOf(p.high)); ctx.lineTo(x, yOf(p.low)); ctx.stroke();
        const candleW = Math.max(2, Math.min(7, step * .48)); const y1 = yOf(p.open); const y2 = yOf(p.close); const bodyY = Math.min(y1, y2); const bodyH = Math.max(1.5, Math.abs(y2 - y1));
        ctx.fillRect(x - candleW / 2, bodyY, candleW, bodyH);
      });
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'top'; ctx.fillStyle = '#a5afb2';
    [0, 9, 19, 29].forEach((index, i) => { const labels = ['01', '10', '20', String(state.day).padStart(2, '0')]; ctx.fillText(labels[i], left + (index + .5) * step, bottom + 7); });
    byId('chart-stock-name').innerHTML = `<span class="chart-stock-dot"></span>${stock.name}　<span class="${cls(stock.price - stock.previousClose)}">${money(stock.price)}</span>`;
    byId('chart-empty').classList.add('hidden');
  }

  function checkBadges() { state.achievements = state.achievements || []; BADGES.forEach(b => { if (!state.achievements.includes(b.id) && b.test(state)) { state.achievements.push(b.id); notify('解锁练习成就：' + b.name, 'success'); } }); byId('achievements-list').innerHTML = BADGES.map(b => `<span class="achievement ${state.achievements.includes(b.id) ? 'unlocked' : ''}">${state.achievements.includes(b.id) ? '✦' : '◇'} ${b.name}</span>`).join(''); }
  function renderAll() { renderSummary(); renderMarket(); renderTrade(); renderPositions(); renderRecords(); checkBadges(); drawChart(); }

  function resetAccount() {
    if (!window.confirm('确定要重置模拟账户吗？资金、持仓、行情和交易记录都会恢复初始状态。')) return;
    state = makeInitialState(); selectedCode = stockSeeds[0].code; byId('stock-search').value = ''; persist(); setTradeSide('buy'); renderAll(); notify('模拟账户已重置，初始资金 ¥1,000,000.00。', 'success');
  }

  function init() {
    state = loadState();
    mode=state.mode||'history';selectedCode=state.selectedCode||stockSeeds[0].code;realDates=Array.isArray(state.realDates)?state.realDates:[];replayIndex=Number.isInteger(state.replayIndex)?state.replayIndex:-1;selectedReal=Array.isArray(state.selectedReal)?state.selectedReal:[];
    const urlSeed = new URLSearchParams(location.search).has('seed') ? (new URLSearchParams(location.search).get('seed') || '').toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12) : '';
    if (urlSeed && safeGet('shiguang-seed-url-used') !== urlSeed) { state = makeInitialState(urlSeed); safeSet('shiguang-seed-url-used', urlSeed); persist(); }
    byId('advance-day').addEventListener('click', advanceDay);
    function bindStockFilter(inputId, selectId) {
      const input = byId(inputId), select = byId(selectId);
      if (!input || !select) return;
      input.addEventListener('input', () => {
        const q = input.value.trim().toLowerCase();
        [...select.options].forEach(o => { o.hidden = !!q && !(o.value.includes(q) || o.textContent.toLowerCase().includes(q)); });
      });
    }
    bindStockFilter('history-filter', 'history-stocks');
    bindStockFilter('live-filter', 'live-stock');
    realUniverse.forEach(s=>{const o=document.createElement('option');o.value=s.code;o.textContent=`${s.name}（${s.code}）`;byId('history-stocks').appendChild(o);const l=o.cloneNode(true);byId('live-stock').appendChild(l);});
    (selectedReal.length?selectedReal:['600519','000001','300750']).forEach(c=>{const o=byId('history-stocks').querySelector(`[value="${c}"]`);if(o)o.selected=true;});
    byId('mode-history').addEventListener('click',()=>setMode('history'));byId('mode-live').addEventListener('click',()=>setMode('live'));byId('mode-fiction').addEventListener('click',()=>setMode('fiction'));
    byId('load-history').addEventListener('click',loadHistory);byId('live-refresh').addEventListener('click',refreshLive);
    byId('live-auto').addEventListener('change',e=>{if(liveTimer)clearInterval(liveTimer);liveTimer=e.target.checked&&mode==='live'?setInterval(refreshLive,15000):null;});
    byId('live-stock').addEventListener('change',()=>{if(mode==='live')refreshLive();});
    if(state.historyStart)byId('history-start').value=state.historyStart;if(state.historyEnd)byId('history-end').value=state.historyEnd;
    byId('trade-form').addEventListener('submit', executeTrade);
    byId('trade-quantity').addEventListener('input', updateTradeEstimate);
    byId('stock-search').addEventListener('input', renderMarket);
    byId('reset-account').addEventListener('click', resetAccount);
    byId('load-seed').addEventListener('click', () => { const seed = byId('seed-input').value.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 12); if (!seed) return notify('请输入剧本码。', 'error'); if (window.confirm(`使用剧本码 ${seed} 重新开始？账户、行情与记录会重置。`)) { state = makeInitialState(seed); selectedCode = stockSeeds[0].code; persist(); renderAll(); notify('已载入剧本码 ' + seed, 'success'); } });
    const finishGuide = () => { safeSet('shiguang-onboarding-done','1'); byId('onboarding').classList.add('hidden'); };
    byId('finish-onboarding').addEventListener('click', finishGuide); byId('skip-onboarding').addEventListener('click', finishGuide); if (!safeGet('shiguang-onboarding-done')) byId('onboarding').classList.remove('hidden');
    document.querySelectorAll('.trade-side').forEach((button) => button.addEventListener('click', () => setTradeSide(button.dataset.side)));
    document.querySelectorAll('.chart-tab').forEach((button) => button.addEventListener('click', () => {
      chartType = button.dataset.chart;
      document.querySelectorAll('.chart-tab').forEach((tab) => { const active = tab === button; tab.classList.toggle('active', active); tab.setAttribute('aria-selected', String(active)); }); drawChart();
    }));
    document.querySelectorAll('.quantity-shortcuts button').forEach((button) => button.addEventListener('click', () => {
      const pos = state.positions[selectedCode];
      const stock = findStock(selectedCode); const maxBuy = () => { let n = Math.floor(state.cash / (stock.price * 100)) * 100; while (n > 0 && stock.price * n + commission(stock.price * n) > state.cash) n -= 100; return n; }; const available = tradeSide === 'buy' ? maxBuy() : Math.floor(canSell(pos) / 100) * 100; const key = button.dataset.quantity; byId('trade-quantity').value = key === '100' ? 100 : key === 'all' ? available : Math.floor((tradeSide === 'buy' ? maxBuy() : available) * (key === 'quarter' ? .25 : .5) / 100) * 100;
      updateTradeEstimate();
    }));
    window.addEventListener('resize', drawChart);
    setTradeSide('buy');
    refreshModeUI();if(mode==='history'&&realDates.length&&replayIndex>=0)applyRealDate();
    renderAll();
    if(mode==='history'&&!realDates.length)loadHistory();else if(mode==='live')refreshLive();
  }
  init();
})();
