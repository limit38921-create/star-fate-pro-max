import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import OpenAI from 'openai';
import { Solar } from 'lunar-javascript';
import { tarotDeck } from './tarot.js';
import { calculateFiveGrid } from './name.js';
import { calculateZiwei } from './ziwei.js';

const app = express();
app.use(cors({ origin: process.env.APP_ORIGIN || false }));
app.use(express.json({ limit: '40kb' }));
app.use(express.static('dist'));
app.use('/src', express.static('src'));

app.get('/api/health', (_req,res)=>res.json({
  ok:true, aiConfigured:!!(process.env.OPENAI_API_KEY && process.env.OPENAI_MODEL),
  cloudConfigured:false, ziweiEngineEnabled:process.env.ZIWEI_ENGINE_ENABLED==='true'
}));

app.post('/api/calendar/lunar', (req,res)=>{
  try {
    const {year,month,day,hour=12,minute=0} = req.body || {};
    if (![year,month,day].every(Number.isInteger)) return res.status(400).json({error:'請提供有效的國曆年月日。'});
    const solar = Solar.fromYmdHms(year,month,day,hour,minute,0);
    const lunar = solar.getLunar();
    res.json({
      solar:solar.toYmd(), lunar:lunar.toString(), lunarYear:lunar.getYear(),
      lunarMonth:lunar.getMonth(), lunarDay:lunar.getDay(),
      ganzhiYear:lunar.getYearInGanZhi(), ganzhiMonth:lunar.getMonthInGanZhi(),
      ganzhiDay:lunar.getDayInGanZhi(), zodiac:lunar.getYearShengXiao(),
      jieQi:lunar.getJieQi()
    });
  } catch(e) { res.status(400).json({error:'日期換算失敗：'+e.message}); }
});

app.post('/api/ziwei/chart', (req,res)=>{
  const result = calculateZiwei(req.body || {});
  if (!result.ok) return res.status(501).json(result);
  res.json(result);
});

app.get('/api/tarot/deck', (_req,res)=>res.json({count:tarotDeck.length,cards:tarotDeck}));
app.post('/api/name/five-grid', (req,res)=>{
  const result = calculateFiveGrid(req.body || {});
  if (!result.ok) return res.status(400).json(result);
  res.json(result);
});

app.post('/api/ai/reading', async (req,res)=>{
  if (!process.env.OPENAI_API_KEY || !process.env.OPENAI_MODEL)
    return res.status(503).json({error:'AI 尚未啟用：請在伺服器 .env 設定 OPENAI_API_KEY 與 OPENAI_MODEL。'});
  const {profile={}, topic='整體人生方向', systems={}, period='近期'} = req.body || {};
  const safeInput = JSON.stringify({profile,topic,systems,period}).slice(0,12000);
  try {
    const client = new OpenAI({apiKey:process.env.OPENAI_API_KEY});
    const response = await client.responses.create({
      model:process.env.OPENAI_MODEL,
      instructions:`你是「星命秘境」的文化命理解讀助理。請使用繁體中文，清楚區分已計算的曆法/命盤資料與象徵性詮釋。不得捏造未提供的紫微星曜、康熙筆畫或牌卡結果；缺少資料就明確說明。命理內容只作娛樂、自我反思，不可宣稱能確定預知未來，不可提供醫療診斷、法律結論或具體投資買賣指令。回答包含：整體摘要、工作、財務習慣、關係、指定期間的行動建議、限制與不確定性。`,
      input:`請根據以下使用者提供的命理資料產生解讀：${safeInput}`
    });
    res.json({reading:response.output_text});
  } catch(e) {
    console.error('OpenAI request failed',e?.message);
    res.status(502).json({error:'AI 服務暫時無法回應，請稍後再試。'});
  }
});

app.post('/api/forecasts', async (req,res)=>{
  const {profile={},period='daily',date=new Date().toISOString().slice(0,10),systems={}}=req.body||{};
  if (!['daily','monthly','yearly'].includes(period)) return res.status(400).json({error:'period 必須是 daily、monthly 或 yearly。'});
  req.body={profile,topic:'工作、財務、愛情與生活方向',systems,period:`${period} ${date}`};
  // Use same secure AI path without exposing any secret to the browser.
  if (!process.env.OPENAI_API_KEY || !process.env.OPENAI_MODEL)
    return res.status(503).json({error:'請先設定伺服器端 AI 金鑰及模型。'});
  try {
    const client = new OpenAI({apiKey:process.env.OPENAI_API_KEY});
    const response = await client.responses.create({
      model:process.env.OPENAI_MODEL,
      instructions:'以繁體中文提供每日、每月或每年反思型運勢。分成工作、財務、愛情、人際、行動建議五項。不得保證事件發生，不得把占卜當成投資或醫療建議；說明這是娛樂與自我反思。',
      input:JSON.stringify({profile,period,date,systems}).slice(0,12000)
    });
    res.json({period,date,forecast:response.output_text});
  } catch(e) { res.status(502).json({error:'流年解讀暫時失敗。'}); }
});

// No-membership mode: profile and reading history stay in browser localStorage.
app.get('/api/storage-mode', (_req,res)=>res.json({mode:'local-only',membershipRequired:false}));

const port=Number(process.env.PORT||8787);
app.listen(port,()=>console.log(`Xingming PRO MAX API listening on ${port}`));
