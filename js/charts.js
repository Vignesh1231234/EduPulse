/* ============ EduPulse · Lightweight SVG Charts ============ */
window.Edu = window.Edu || {};
Edu.charts = {};

Edu.charts.donut = function(container, percent, opts){
  opts = opts || {};
  const size = opts.size || 150;
  const thick = opts.thickness || 15;
  const color = opts.color || "#8b5cf6";
  const r = (size - thick) / 2;
  const C = 2 * Math.PI * r;
  const p = Math.max(0, Math.min(100, percent || 0));
  const dash = (p / 100) * C;
  container.innerHTML =
    '<div class="donut-wrap">' +
    '<svg width="'+size+'" height="'+size+'" viewBox="0 0 '+size+' '+size+'">' +
      '<circle cx="'+(size/2)+'" cy="'+(size/2)+'" r="'+r+'" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="'+thick+'"/>' +
      `<circle cx="${size/2}" cy="${size/2}" r="${r}" fill="none" stroke="${color}" stroke-width="${thick}" stroke-linecap="round" stroke-dasharray="${dash.toFixed(2)}" stroke-dashoffset="${(C-dash).toFixed(2)}" transform="rotate(-90 ${size/2} ${size/2})"/>` +
      '<text x="50%" y="47%" text-anchor="middle" dominant-baseline="middle" fill="#eef1f8" font-size="'+(size/5.4)+'" font-weight="700" font-family="Sora, sans-serif">'+Math.round(p)+'%</text>' +
      '<text x="50%" y="63%" text-anchor="middle" fill="#97a0b5" font-size="9.5" font-weight="600" font-family="Inter, sans-serif" letter-spacing="1.5">ATTENDANCE</text>' +
    '</svg></div>';
};

Edu.charts.area = function(container, points, opts){
  opts = opts || {};
  const w = 720, h = 260, padL = 44, padR = 18, padT = 18, padB = 30;
  const n = points.length;
  const values = points.map(function(p){ return p.value; });
  const dataMin = Math.min.apply(null, values);
  const dataMax = Math.max.apply(null, values);
  const lo = Math.max(0, Math.floor((dataMin - 3) / 10) * 10);
  let hi = Math.min(opts.max || 100, Math.ceil((dataMax + 3) / 10) * 10);
  if(hi - lo < 20) hi = Math.min(opts.max || 100, lo + 20);
  const rawStep = (hi - lo) / 4;
  const step = [5, 10, 20, 25].find(function(c){ return c >= rawStep; }) || 25;
  const top = Math.min(opts.max || 100, lo + step * 4);
  const span = Math.max(1, top - lo);
  const ih = h - padT - padB;
  const iw = w - padL - padR;
  const X = function(i){ return padL + (n <= 1 ? iw/2 : (i/(n-1))*iw); };
  const Y = function(v){ return padT + ih - ((v - lo) / span) * ih; };

  // smooth curve with horizontal control points (never overshoots vertically)
  let line = "M " + X(0).toFixed(1) + " " + Y(points[0].value).toFixed(1);
  for(let i = 1; i < n; i++){
    const x0 = X(i-1), y0 = Y(points[i-1].value);
    const x1 = X(i), y1 = Y(points[i].value);
    const cx = (x1 - x0) / 2;
    line += " C " + (x0 + cx).toFixed(1) + " " + y0.toFixed(1) + ", " + (x1 - cx).toFixed(1) + " " + y1.toFixed(1) + ", " + x1.toFixed(1) + " " + y1.toFixed(1);
  }
  const base = (padT + ih).toFixed(1);
  const area = line + " L " + X(n-1).toFixed(1) + " " + base + " L " + X(0).toFixed(1) + " " + base + " Z";
  const gid = "ag"+Math.round(Math.random()*1e6);
  const lgid = "lg"+Math.round(Math.random()*1e6);

  let grid = "";
  for(let v = lo; v <= top; v += step){
    const yv = Y(v);
    grid += '<line x1="'+padL+'" y1="'+yv.toFixed(1)+'" x2="'+(w-padR).toFixed(1)+'" y2="'+yv.toFixed(1)+'" stroke="rgba(255,255,255,'+(v===lo?".12":".06")+')" stroke-width="1" '+(v===lo?'':'stroke-dasharray="2 6"')+'/>';
    grid += '<text x="'+(padL-9)+'" y="'+(yv+3.5).toFixed(1)+'" text-anchor="end" fill="#8b95aa" font-size="10" font-weight="600" font-family="Inter, sans-serif">'+v+'%</text>';
  }

  const idxs = [];
  const stepI = Math.max(1, Math.ceil((n-1)/4));
  for(let i=0;i<n;i+=stepI) idxs.push(i);
  if(idxs[idxs.length-1] !== n-1) idxs.push(n-1);
  let xlabels = "";
  idxs.forEach(function(i){
    xlabels += '<text x="'+X(i).toFixed(1)+'" y="'+(h-8)+'" text-anchor="'+(i===0?"start":(i===n-1?"end":"middle"))+'" fill="#8b95aa" font-size="10" font-family="Inter, sans-serif">'+points[i].label+'</text>';
  });

  let dots = "";
  for(let i=0;i<n;i++){
    if(i % 5 !== 0 && i !== n-1) continue;
    const isLast = i === n-1;
    dots += '<circle cx="'+X(i).toFixed(1)+'" cy="'+Y(points[i].value).toFixed(1)+'" r="'+(isLast?4.5:2.5)+'" fill="'+(isLast?"#c4b5fd":"#a78bfa")+'" stroke="#0a0f1e" stroke-width="2"><title>'+points[i].label+": "+points[i].value+"%</title></circle>";
  }
  const last = points[n-1];
  const anchorEnd = X(n-1) > w - 90;
  const lastLabel = '<text x="'+(X(n-1) + (anchorEnd ? -12 : 12)).toFixed(1)+'" y="'+(Y(last.value) + 4).toFixed(1)+'" text-anchor="'+(anchorEnd?"end":"start")+'" fill="#e7eaf3" font-size="12" font-weight="800" font-family="Inter, sans-serif">'+last.value+'%</text>';

  container.innerHTML =
    '<svg class="chart-svg" viewBox="0 0 '+w+' '+h+'" style="width:100%;height:auto;max-height:300px" role="img" aria-label="Attendance trend">' +
      '<defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#a78bfa" stop-opacity="0.32"/><stop offset="100%" stop-color="#a78bfa" stop-opacity="0"/></linearGradient>' +
      '<linearGradient id="'+lgid+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#6366f1"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs>' +
      grid +
      '<path d="'+area+'" fill="url(#'+gid+')" />' +
      '<path d="'+line+'" fill="none" stroke="url(#'+lgid+')" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" />' +
      dots + lastLabel + xlabels +
    '</svg>';
};

Edu.charts.bars = function(container, data, opts){
  opts = opts || {};
  const w = 640, h = 280, padT = 28, padB = 48, padL = 44, padR = 16;
  const max = opts.max || 100;
  const ih = h - padT - padB;
  const iw = w - padL - padR;
  const step = iw / data.length;
  const bw = Math.min(54, step * 0.5);
  const X = function(i){ return padL + step*i + step/2; };
  const Y = function(v){ return padT + ih - (Math.min(max, v)/max)*ih; };
  const gid = "bg"+Math.round(Math.random()*1e6);
  const gid2 = "bg"+Math.round(Math.random()*1e6)+"h";

  function barPath(x, yTop, bw, bh, r){
    r = Math.min(r, bh, bw/2);
    const yBot = yTop + bh;
    return "M"+x.toFixed(1)+" "+yBot.toFixed(1)+
      " L"+x.toFixed(1)+" "+(yTop+r).toFixed(1)+
      " Q"+x.toFixed(1)+" "+yTop.toFixed(1)+" "+(x+r).toFixed(1)+" "+yTop.toFixed(1)+
      " L"+(x+bw-r).toFixed(1)+" "+yTop.toFixed(1)+
      " Q"+(x+bw).toFixed(1)+" "+yTop.toFixed(1)+" "+(x+bw).toFixed(1)+" "+(yTop+r).toFixed(1)+
      " L"+(x+bw).toFixed(1)+" "+yBot.toFixed(1)+" Z";
  }

  let grid = "";
  [0,25,50,75,100].forEach(function(v){
    const y = Y(v);
    grid += '<line x1="'+padL+'" y1="'+y.toFixed(1)+'" x2="'+(w-padR)+'" y2="'+y.toFixed(1)+'" stroke="rgba(255,255,255,'+(v===0?".16":".06")+')" stroke-width="1" '+(v===0?'':'stroke-dasharray="3 6"')+'/>';
    grid += '<text x="'+(padL-10)+'" y="'+(y+3.5).toFixed(1)+'" text-anchor="end" fill="#6b7488" font-size="10" font-family="Inter, sans-serif">'+v+'</text>';
  });

  let bars = "", vals = "", labels = "";
  data.forEach(function(d, i){
    const x = X(i) - bw/2;
    const yTop = Y(d.value);
    const bh = Math.max(3, (padT + ih) - yTop);
    const short = d.label.length > 13 ? d.label.slice(0, 12) + "…" : d.label;
    bars += '<path d="'+barPath(x, yTop, bw, bh, 9)+'" fill="url(#'+gid+')"><title>'+d.label+": "+d.value+"%</title></path>";
    bars += '<line x1="'+(x+2).toFixed(1)+'" y1="'+(yTop+4).toFixed(1)+'" x2="'+(x+bw-2).toFixed(1)+'" y2="'+(yTop+4).toFixed(1)+'" stroke="url(#'+gid2+')" stroke-width="2" stroke-linecap="round" opacity="0.8"/>';
    vals += '<text x="'+(X(i)).toFixed(1)+'" y="'+(yTop-9).toFixed(1)+'" text-anchor="middle" fill="#e7eaf3" font-size="11" font-weight="700" font-family="Inter, sans-serif">'+d.value+'%</text>';
    labels += '<text x="'+(X(i)).toFixed(1)+'" y="'+(h-16)+'" text-anchor="middle" fill="#97a0b5" font-size="10.5" font-family="Inter, sans-serif">'+short+'</text>';
  });

  container.innerHTML =
    '<svg class="chart-svg" viewBox="0 0 '+w+' '+h+'" style="width:100%;height:auto;max-height:300px" role="img" aria-label="Marks by subject">' +
      '<defs>' +
        '<linearGradient id="'+gid+'" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#c4b5fd"/><stop offset="55%" stop-color="#8b5cf6"/><stop offset="100%" stop-color="#6366f1"/></linearGradient>' +
        '<linearGradient id="'+gid2+'" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.55"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0.1"/></linearGradient>' +
      '</defs>' +
      grid + bars + vals + labels +
    '</svg>';
};
