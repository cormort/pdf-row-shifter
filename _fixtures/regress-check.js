// 驗收：曾經壞過的操作行為（版面有沒有越線看 baseline-check.js，這支只看操作）。
//
// 跑法：同 baseline-check.js，在 index.html 的 console 貼上整個檔，然後：
//   await regress()
//
// 回傳 {項目: true/false}；全部 true 就是過。會載入 samples/ 裡的檔，也會動到畫面，跑完重新整理即可。

async function regress() {
  const ok = {}, wait = ms => new Promise(r => setTimeout(r, ms));
  const open = async (name, spr = false) => {
    spread.checked = spr; freeMode.checked = false;
    const blob = await (await fetch('/samples/' + encodeURIComponent(name))).blob();
    take(new File([blob], name)); await loading;
  };
  const A = '03-參考-OF-03-用人費用.pdf', B = '03-參考-OF-05-固資來源.pdf';
  const objs = () => out.querySelectorAll('[data-o]').length;

  await open(A); const gapA = SINKGAP / LH; await open(B);
  ok['合計離地線預設值跟著每份檔的列高'] = Math.abs(gapA - .5) < .01 && Math.abs(SINKGAP / LH - .5) < .01;

  await open(A);
  const row = out.querySelectorAll('.row')[5], seg = row.querySelector('.seg');
  const rule = [...out.querySelectorAll('.page')[0].querySelectorAll('.ln')].filter(e => e.offsetHeight > 200)
    .map(e => e.offsetLeft).sort((a, b) => a - b)[1];
  seg.style.left = (rule - seg.offsetWidth / 2) * 72 / 96 + 'pt'; seg.style.transform = '';
  chk(); ok['檢查抓得到表身被欄線壓到的字'] = seg.classList.contains('ovl'); chk();

  const order = () => units.map(u => u[0].y).join(), rowAt = i => out.querySelectorAll('.row')[i];
  rowAt(2).ondragstart(); rowAt(8).ondrop(new DragEvent('drop')); const once = order();
  rowAt(3).ondrop(new DragEvent('drop'));
  ok['拖完一次後從外面丟檔到列上不會再重排'] = order() === once;

  fnAll.value = 'Arial'; fnAll.onchange(); freeMode.click();
  const n = objs(); blang.click(); blang.click();
  ok['自由編輯切語言不會蓋掉畫面'] = n > 0 && objs() === n;
  fsels.clear(); fsels.add('t,0,3'); paintFsel(); fontSel.value = 'Courier New'; fontSel.onchange();
  ok['選過整份字型後仍能單獨換字型'] = /Courier/.test(fel('t,0,3').style.fontFamily) && /Arial/.test(fel('t,0,4').style.fontFamily);
  undo(); ok['自由編輯的復原不會動到表格模式'] = fobj('t,0,3').f === 'Arial' && objs() === n;
  fnAll.value = ''; fontAll = '';

  const i = fpages[0].l.findIndex(l => l.w > 100); setCat('l'); fsels.add('l,0,' + i); paintFsel();
  for (const v of ['', '2', '200']) { lnLen.value = v; lnLen.oninput(); }
  ok['清空線長重打不會把橫線變直線'] = fpages[0].l[i].w === 200 && !fpages[0].l[i].h;
  setCat('t');

  window.__pwn = 0;
  const bad = '0"><img src=x onerror="window.__pwn=1">';
  take(new File([JSON.stringify({ v: 1, pageW: 595, H: 842, fpages: [{ w: 595, h: 842, l: [], t: [{ x: bad, y: 20, sz: 12, t: bad, hid: bad }] }] })], 'x.json'));
  await loading; await wait(300);
  ok['存檔裡夾帶的 HTML 不會執行'] = !window.__pwn && !out.querySelector('img') && objs() === 1;

  console.table(ok);
  return ok;
}
