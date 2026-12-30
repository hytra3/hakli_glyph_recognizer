// Makes the one-page sheet for the person recording the voice, from script.json. Usage: node tools/video/sheet.js <out.pdf>
const {chromium}=require('playwright'),fs=require('fs'),path=require('path');
const cfg=JSON.parse(fs.readFileSync(path.join(__dirname,'script.json'))),font=f=>fs.readFileSync(path.join(__dirname,f)).toString('base64');
const rows=Object.values(cfg.scenes).map((s,i)=>`<tr><td class=n>${i+1}</td><td dir=ltr>${s.say.en}</td><td dir=rtl class=a>${s.say.ar}</td></tr>`).join('');
const html=`<!DOCTYPE html><meta charset=utf-8><style>
@font-face{font-family:V;src:url(data:font/woff2;base64,${font('naskh.woff2')});font-weight:400 700;unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF}
@font-face{font-family:V;src:url(data:font/woff2;base64,${font('sans.woff2')});font-weight:100 900;unicode-range:U+0000-024F,U+2000-206F}
@page{size:A4;margin:14mm}body{font:14px/1.6 V,sans-serif;color:#3a3044;margin:0}h1{color:#5d4e6d;font-size:24px;margin:0}
.two{display:grid;grid-template-columns:1fr 1fr;gap:26px;margin-bottom:14px}.two ul{padding-inline-start:18px;margin:6px 0}
.a{font-size:18px;line-height:1.75}[dir=rtl] ul{font-size:16px;line-height:1.75}
table{width:100%;border-collapse:collapse}td{border-top:1px solid #d9cfbd;padding:9px 8px;vertical-align:middle;width:47%}.n{width:6%;font-weight:700;color:#a0674f;font-size:20px}tr{break-inside:avoid}
</style><div class=two><div dir=ltr><h1>Voice for the hudhud.dev video</h1><ul><li>Use Jibbali (Shehri) or Arabic, whichever you prefer.</li><li>These lines are a guide. Say them in your own words.</li><li>Record each line separately, and say its number when you send it.</li><li>Choose a quiet room and hold the phone close.</li><li>The video will be public on YouTube.</li></ul></div>
<div dir=rtl><h1>صوت لفيديو hudhud.dev</h1><ul><li>تحدّث بالجبالية (الشحرية) أو بالعربية، كما تفضّل.</li><li>هذه الجمل للاسترشاد فقط، فقلها بأسلوبك.</li><li>سجّل كل جملة وحدها، واذكر رقمها عند إرسالها.</li><li>اختر مكانًا هادئًا وقرّب الهاتف منك.</li><li>سيُنشر الفيديو للجميع على يوتيوب.</li></ul></div></div><table>${rows}</table>`;
(async()=>{const b=await chromium.launch(),p=await b.newPage();await p.setContent(html);await p.evaluate(()=>document.fonts.ready);await p.pdf({path:process.argv[2]||'voice-lines.pdf',preferCSSPageSize:true,printBackground:true});await b.close()})();
